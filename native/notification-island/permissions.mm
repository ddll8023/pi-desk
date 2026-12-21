// 在 Electron 主进程读取应用本身的系统授权。只有显式请求才允许系统弹窗。
#import <Foundation/Foundation.h>
#import <UserNotifications/UserNotifications.h>
#import <Intents/Intents.h>
#include <node_api.h>

// Apple 回调不保证运行在 JS 线程，仅通过线程安全函数返回固定枚举。
static void deliver(napi_env env, napi_value callback, void *, void *data) {
    if (!env) return;
    napi_value result, receiver;
    napi_get_undefined(env, &receiver);
    napi_create_string_utf8(env, static_cast<const char *>(data), NAPI_AUTO_LENGTH, &result);
    const napi_status status = napi_call_function(env, receiver, callback, 1, &result, nullptr);
    if (status != napi_ok && status != napi_pending_exception) {
        napi_throw_error(env, nullptr, "无法返回通知授权状态");
    }
}

static napi_value query(napi_env env, napi_callback_info info) {
    napi_value args[3], name, nilValue;
    size_t count = 3;
    bool focus = false, request = false;
    napi_valuetype type;
    if (napi_get_cb_info(env, info, &count, args, nullptr, nullptr) != napi_ok ||
        count != 3 || napi_typeof(env, args[2], &type) != napi_ok || type != napi_function) {
        napi_throw_type_error(env, nullptr, "权限查询需要两个布尔参数和回调函数");
        return nullptr;
    }
    napi_get_undefined(env, &nilValue);
    napi_threadsafe_function fn;
    if (napi_get_value_bool(env, args[0], &focus) != napi_ok ||
        napi_get_value_bool(env, args[1], &request) != napi_ok ||
        napi_create_string_utf8(env, "pi-notification-permission", NAPI_AUTO_LENGTH, &name) != napi_ok ||
        napi_create_threadsafe_function(env, args[2], nullptr, name, 1, 1, nullptr, nullptr, nullptr, deliver, &fn) != napi_ok) {
        deliver(env, args[2], nullptr, const_cast<char *>("unknown"));
        return nilValue;
    }
    if (napi_unref_threadsafe_function(env, fn) != napi_ok) {
        napi_release_threadsafe_function(fn, napi_tsfn_abort);
        deliver(env, args[2], nullptr, const_cast<char *>("unknown"));
        return nilValue;
    }
    void (^finish)(const char *) = ^(const char *state) {
        if (napi_call_threadsafe_function(fn, const_cast<char *>(state), napi_tsfn_nonblocking) == napi_closing) return;
        napi_release_threadsafe_function(fn, napi_tsfn_release);
    };
    @try {
        if (focus) {
            INFocusStatusCenter *center = INFocusStatusCenter.defaultCenter;
            void (^readFocus)(INFocusStatusAuthorizationStatus) = ^(INFocusStatusAuthorizationStatus status) {
                if (status == INFocusStatusAuthorizationStatusAuthorized) {
                    NSNumber *active = center.focusStatus.isFocused;
                    finish(!active ? "unknown" : (active.boolValue ? "focused" : "allowed"));
                } else if (status == INFocusStatusAuthorizationStatusNotDetermined) {
                    finish([NSBundle.mainBundle objectForInfoDictionaryKey:@"NSFocusStatusUsageDescription"] ? "ask" : "unknown");
                } else finish("denied");
            };
            if (request && center.authorizationStatus == INFocusStatusAuthorizationStatusNotDetermined &&
                [NSBundle.mainBundle objectForInfoDictionaryKey:@"NSFocusStatusUsageDescription"]) {
                [center requestAuthorizationWithCompletionHandler:readFocus];
            } else readFocus(center.authorizationStatus);
        } else {
            UNUserNotificationCenter *center = UNUserNotificationCenter.currentNotificationCenter;
            if (request) {
                [center requestAuthorizationWithOptions:(UNAuthorizationOptionAlert | UNAuthorizationOptionSound)
                    completionHandler:^(BOOL granted, NSError *error) {
                        finish(error ? "unknown" : (granted ? "allowed" : "denied"));
                    }];
            } else {
                [center getNotificationSettingsWithCompletionHandler:^(UNNotificationSettings *settings) {
                    switch (settings.authorizationStatus) {
                        case UNAuthorizationStatusAuthorized: finish("allowed"); break;
                        case UNAuthorizationStatusDenied: finish("denied"); break;
                        case UNAuthorizationStatusNotDetermined: finish("ask"); break;
                        default: finish("unknown");
                    }
                }];
            }
        }
    } @catch (NSException *exception) { finish("unknown"); }
    return nilValue;
}

NAPI_MODULE_INIT() {
    napi_value function;
    napi_create_function(env, "query", NAPI_AUTO_LENGTH, query, nullptr, &function);
    napi_set_named_property(env, exports, "query", function);
    return exports;
}

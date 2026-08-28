"use strict";
var __create = Object.create;
var __defProp = Object.defineProperty;
var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
var __getOwnPropNames = Object.getOwnPropertyNames;
var __getProtoOf = Object.getPrototypeOf;
var __hasOwnProp = Object.prototype.hasOwnProperty;
var __esm = (fn, res, err) => function __init() {
  if (err) throw err[0];
  try {
    return fn && (res = (0, fn[__getOwnPropNames(fn)[0]])(fn = 0)), res;
  } catch (e) {
    throw err = [e], e;
  }
};
var __commonJS = (cb, mod) => function __require() {
  try {
    return mod || (0, cb[__getOwnPropNames(cb)[0]])((mod = { exports: {} }).exports, mod), mod.exports;
  } catch (e) {
    throw mod = 0, e;
  }
};
var __export = (target, all) => {
  for (var name in all)
    __defProp(target, name, { get: all[name], enumerable: true });
};
var __copyProps = (to, from, except, desc) => {
  if (from && typeof from === "object" || typeof from === "function") {
    for (let key of __getOwnPropNames(from))
      if (!__hasOwnProp.call(to, key) && key !== except)
        __defProp(to, key, { get: () => from[key], enumerable: !(desc = __getOwnPropDesc(from, key)) || desc.enumerable });
  }
  return to;
};
var __toESM = (mod, isNodeMode, target) => (target = mod != null ? __create(__getProtoOf(mod)) : {}, __copyProps(
  // If the importer is in node compatibility mode or this is not an ESM
  // file that has been converted to a CommonJS file using a Babel-
  // compatible transform (i.e. "__esModule" has not been set), then set
  // "default" to the CommonJS "module.exports" for node compatibility.
  isNodeMode || !mod || !mod.__esModule ? __defProp(target, "default", { value: mod, enumerable: true }) : target,
  mod
));
var __toCommonJS = (mod) => __copyProps(__defProp({}, "__esModule", { value: true }), mod);

// node_modules/zustand/esm/vanilla.mjs
var createStoreImpl, createStore;
var init_vanilla = __esm({
  "node_modules/zustand/esm/vanilla.mjs"() {
    createStoreImpl = (createState) => {
      let state;
      const listeners = /* @__PURE__ */ new Set();
      const setState = (partial, replace) => {
        const nextState = typeof partial === "function" ? partial(state) : partial;
        if (!Object.is(nextState, state)) {
          const previousState = state;
          state = (replace != null ? replace : typeof nextState !== "object" || nextState === null) ? nextState : Object.assign({}, state, nextState);
          listeners.forEach((listener) => listener(state, previousState));
        }
      };
      const getState = () => state;
      const getInitialState = () => initialState;
      const subscribe = (listener) => {
        listeners.add(listener);
        return () => listeners.delete(listener);
      };
      const api2 = { setState, getState, getInitialState, subscribe };
      const initialState = state = createState(setState, getState, api2);
      return api2;
    };
    createStore = ((createState) => createState ? createStoreImpl(createState) : createStoreImpl);
  }
});

// node_modules/react/cjs/react.production.js
var require_react_production = __commonJS({
  "node_modules/react/cjs/react.production.js"(exports2) {
    "use strict";
    var REACT_ELEMENT_TYPE = /* @__PURE__ */ Symbol.for("react.transitional.element");
    var REACT_PORTAL_TYPE = /* @__PURE__ */ Symbol.for("react.portal");
    var REACT_FRAGMENT_TYPE = /* @__PURE__ */ Symbol.for("react.fragment");
    var REACT_STRICT_MODE_TYPE = /* @__PURE__ */ Symbol.for("react.strict_mode");
    var REACT_PROFILER_TYPE = /* @__PURE__ */ Symbol.for("react.profiler");
    var REACT_CONSUMER_TYPE = /* @__PURE__ */ Symbol.for("react.consumer");
    var REACT_CONTEXT_TYPE = /* @__PURE__ */ Symbol.for("react.context");
    var REACT_FORWARD_REF_TYPE = /* @__PURE__ */ Symbol.for("react.forward_ref");
    var REACT_SUSPENSE_TYPE = /* @__PURE__ */ Symbol.for("react.suspense");
    var REACT_MEMO_TYPE = /* @__PURE__ */ Symbol.for("react.memo");
    var REACT_LAZY_TYPE = /* @__PURE__ */ Symbol.for("react.lazy");
    var MAYBE_ITERATOR_SYMBOL = Symbol.iterator;
    function getIteratorFn(maybeIterable) {
      if (null === maybeIterable || "object" !== typeof maybeIterable) return null;
      maybeIterable = MAYBE_ITERATOR_SYMBOL && maybeIterable[MAYBE_ITERATOR_SYMBOL] || maybeIterable["@@iterator"];
      return "function" === typeof maybeIterable ? maybeIterable : null;
    }
    var ReactNoopUpdateQueue = {
      isMounted: function() {
        return false;
      },
      enqueueForceUpdate: function() {
      },
      enqueueReplaceState: function() {
      },
      enqueueSetState: function() {
      }
    };
    var assign = Object.assign;
    var emptyObject = {};
    function Component(props, context, updater) {
      this.props = props;
      this.context = context;
      this.refs = emptyObject;
      this.updater = updater || ReactNoopUpdateQueue;
    }
    Component.prototype.isReactComponent = {};
    Component.prototype.setState = function(partialState, callback) {
      if ("object" !== typeof partialState && "function" !== typeof partialState && null != partialState)
        throw Error(
          "takes an object of state variables to update or a function which returns an object of state variables."
        );
      this.updater.enqueueSetState(this, partialState, callback, "setState");
    };
    Component.prototype.forceUpdate = function(callback) {
      this.updater.enqueueForceUpdate(this, callback, "forceUpdate");
    };
    function ComponentDummy() {
    }
    ComponentDummy.prototype = Component.prototype;
    function PureComponent(props, context, updater) {
      this.props = props;
      this.context = context;
      this.refs = emptyObject;
      this.updater = updater || ReactNoopUpdateQueue;
    }
    var pureComponentPrototype = PureComponent.prototype = new ComponentDummy();
    pureComponentPrototype.constructor = PureComponent;
    assign(pureComponentPrototype, Component.prototype);
    pureComponentPrototype.isPureReactComponent = true;
    var isArrayImpl = Array.isArray;
    var ReactSharedInternals = { H: null, A: null, T: null, S: null, V: null };
    var hasOwnProperty = Object.prototype.hasOwnProperty;
    function ReactElement(type, key, self, source, owner, props) {
      self = props.ref;
      return {
        $$typeof: REACT_ELEMENT_TYPE,
        type,
        key,
        ref: void 0 !== self ? self : null,
        props
      };
    }
    function cloneAndReplaceKey(oldElement, newKey) {
      return ReactElement(
        oldElement.type,
        newKey,
        void 0,
        void 0,
        void 0,
        oldElement.props
      );
    }
    function isValidElement(object) {
      return "object" === typeof object && null !== object && object.$$typeof === REACT_ELEMENT_TYPE;
    }
    function escape(key) {
      var escaperLookup = { "=": "=0", ":": "=2" };
      return "$" + key.replace(/[=:]/g, function(match) {
        return escaperLookup[match];
      });
    }
    var userProvidedKeyEscapeRegex = /\/+/g;
    function getElementKey(element, index) {
      return "object" === typeof element && null !== element && null != element.key ? escape("" + element.key) : index.toString(36);
    }
    function noop$1() {
    }
    function resolveThenable(thenable) {
      switch (thenable.status) {
        case "fulfilled":
          return thenable.value;
        case "rejected":
          throw thenable.reason;
        default:
          switch ("string" === typeof thenable.status ? thenable.then(noop$1, noop$1) : (thenable.status = "pending", thenable.then(
            function(fulfilledValue) {
              "pending" === thenable.status && (thenable.status = "fulfilled", thenable.value = fulfilledValue);
            },
            function(error) {
              "pending" === thenable.status && (thenable.status = "rejected", thenable.reason = error);
            }
          )), thenable.status) {
            case "fulfilled":
              return thenable.value;
            case "rejected":
              throw thenable.reason;
          }
      }
      throw thenable;
    }
    function mapIntoArray(children, array, escapedPrefix, nameSoFar, callback) {
      var type = typeof children;
      if ("undefined" === type || "boolean" === type) children = null;
      var invokeCallback = false;
      if (null === children) invokeCallback = true;
      else
        switch (type) {
          case "bigint":
          case "string":
          case "number":
            invokeCallback = true;
            break;
          case "object":
            switch (children.$$typeof) {
              case REACT_ELEMENT_TYPE:
              case REACT_PORTAL_TYPE:
                invokeCallback = true;
                break;
              case REACT_LAZY_TYPE:
                return invokeCallback = children._init, mapIntoArray(
                  invokeCallback(children._payload),
                  array,
                  escapedPrefix,
                  nameSoFar,
                  callback
                );
            }
        }
      if (invokeCallback)
        return callback = callback(children), invokeCallback = "" === nameSoFar ? "." + getElementKey(children, 0) : nameSoFar, isArrayImpl(callback) ? (escapedPrefix = "", null != invokeCallback && (escapedPrefix = invokeCallback.replace(userProvidedKeyEscapeRegex, "$&/") + "/"), mapIntoArray(callback, array, escapedPrefix, "", function(c) {
          return c;
        })) : null != callback && (isValidElement(callback) && (callback = cloneAndReplaceKey(
          callback,
          escapedPrefix + (null == callback.key || children && children.key === callback.key ? "" : ("" + callback.key).replace(
            userProvidedKeyEscapeRegex,
            "$&/"
          ) + "/") + invokeCallback
        )), array.push(callback)), 1;
      invokeCallback = 0;
      var nextNamePrefix = "" === nameSoFar ? "." : nameSoFar + ":";
      if (isArrayImpl(children))
        for (var i = 0; i < children.length; i++)
          nameSoFar = children[i], type = nextNamePrefix + getElementKey(nameSoFar, i), invokeCallback += mapIntoArray(
            nameSoFar,
            array,
            escapedPrefix,
            type,
            callback
          );
      else if (i = getIteratorFn(children), "function" === typeof i)
        for (children = i.call(children), i = 0; !(nameSoFar = children.next()).done; )
          nameSoFar = nameSoFar.value, type = nextNamePrefix + getElementKey(nameSoFar, i++), invokeCallback += mapIntoArray(
            nameSoFar,
            array,
            escapedPrefix,
            type,
            callback
          );
      else if ("object" === type) {
        if ("function" === typeof children.then)
          return mapIntoArray(
            resolveThenable(children),
            array,
            escapedPrefix,
            nameSoFar,
            callback
          );
        array = String(children);
        throw Error(
          "Objects are not valid as a React child (found: " + ("[object Object]" === array ? "object with keys {" + Object.keys(children).join(", ") + "}" : array) + "). If you meant to render a collection of children, use an array instead."
        );
      }
      return invokeCallback;
    }
    function mapChildren(children, func, context) {
      if (null == children) return children;
      var result = [], count = 0;
      mapIntoArray(children, result, "", "", function(child) {
        return func.call(context, child, count++);
      });
      return result;
    }
    function lazyInitializer(payload) {
      if (-1 === payload._status) {
        var ctor = payload._result;
        ctor = ctor();
        ctor.then(
          function(moduleObject) {
            if (0 === payload._status || -1 === payload._status)
              payload._status = 1, payload._result = moduleObject;
          },
          function(error) {
            if (0 === payload._status || -1 === payload._status)
              payload._status = 2, payload._result = error;
          }
        );
        -1 === payload._status && (payload._status = 0, payload._result = ctor);
      }
      if (1 === payload._status) return payload._result.default;
      throw payload._result;
    }
    var reportGlobalError = "function" === typeof reportError ? reportError : function(error) {
      if ("object" === typeof window && "function" === typeof window.ErrorEvent) {
        var event = new window.ErrorEvent("error", {
          bubbles: true,
          cancelable: true,
          message: "object" === typeof error && null !== error && "string" === typeof error.message ? String(error.message) : String(error),
          error
        });
        if (!window.dispatchEvent(event)) return;
      } else if ("object" === typeof process && "function" === typeof process.emit) {
        process.emit("uncaughtException", error);
        return;
      }
      console.error(error);
    };
    function noop() {
    }
    exports2.Children = {
      map: mapChildren,
      forEach: function(children, forEachFunc, forEachContext) {
        mapChildren(
          children,
          function() {
            forEachFunc.apply(this, arguments);
          },
          forEachContext
        );
      },
      count: function(children) {
        var n = 0;
        mapChildren(children, function() {
          n++;
        });
        return n;
      },
      toArray: function(children) {
        return mapChildren(children, function(child) {
          return child;
        }) || [];
      },
      only: function(children) {
        if (!isValidElement(children))
          throw Error(
            "React.Children.only expected to receive a single React element child."
          );
        return children;
      }
    };
    exports2.Component = Component;
    exports2.Fragment = REACT_FRAGMENT_TYPE;
    exports2.Profiler = REACT_PROFILER_TYPE;
    exports2.PureComponent = PureComponent;
    exports2.StrictMode = REACT_STRICT_MODE_TYPE;
    exports2.Suspense = REACT_SUSPENSE_TYPE;
    exports2.__CLIENT_INTERNALS_DO_NOT_USE_OR_WARN_USERS_THEY_CANNOT_UPGRADE = ReactSharedInternals;
    exports2.__COMPILER_RUNTIME = {
      __proto__: null,
      c: function(size) {
        return ReactSharedInternals.H.useMemoCache(size);
      }
    };
    exports2.cache = function(fn) {
      return function() {
        return fn.apply(null, arguments);
      };
    };
    exports2.cloneElement = function(element, config, children) {
      if (null === element || void 0 === element)
        throw Error(
          "The argument must be a React element, but you passed " + element + "."
        );
      var props = assign({}, element.props), key = element.key, owner = void 0;
      if (null != config)
        for (propName in void 0 !== config.ref && (owner = void 0), void 0 !== config.key && (key = "" + config.key), config)
          !hasOwnProperty.call(config, propName) || "key" === propName || "__self" === propName || "__source" === propName || "ref" === propName && void 0 === config.ref || (props[propName] = config[propName]);
      var propName = arguments.length - 2;
      if (1 === propName) props.children = children;
      else if (1 < propName) {
        for (var childArray = Array(propName), i = 0; i < propName; i++)
          childArray[i] = arguments[i + 2];
        props.children = childArray;
      }
      return ReactElement(element.type, key, void 0, void 0, owner, props);
    };
    exports2.createContext = function(defaultValue) {
      defaultValue = {
        $$typeof: REACT_CONTEXT_TYPE,
        _currentValue: defaultValue,
        _currentValue2: defaultValue,
        _threadCount: 0,
        Provider: null,
        Consumer: null
      };
      defaultValue.Provider = defaultValue;
      defaultValue.Consumer = {
        $$typeof: REACT_CONSUMER_TYPE,
        _context: defaultValue
      };
      return defaultValue;
    };
    exports2.createElement = function(type, config, children) {
      var propName, props = {}, key = null;
      if (null != config)
        for (propName in void 0 !== config.key && (key = "" + config.key), config)
          hasOwnProperty.call(config, propName) && "key" !== propName && "__self" !== propName && "__source" !== propName && (props[propName] = config[propName]);
      var childrenLength = arguments.length - 2;
      if (1 === childrenLength) props.children = children;
      else if (1 < childrenLength) {
        for (var childArray = Array(childrenLength), i = 0; i < childrenLength; i++)
          childArray[i] = arguments[i + 2];
        props.children = childArray;
      }
      if (type && type.defaultProps)
        for (propName in childrenLength = type.defaultProps, childrenLength)
          void 0 === props[propName] && (props[propName] = childrenLength[propName]);
      return ReactElement(type, key, void 0, void 0, null, props);
    };
    exports2.createRef = function() {
      return { current: null };
    };
    exports2.forwardRef = function(render) {
      return { $$typeof: REACT_FORWARD_REF_TYPE, render };
    };
    exports2.isValidElement = isValidElement;
    exports2.lazy = function(ctor) {
      return {
        $$typeof: REACT_LAZY_TYPE,
        _payload: { _status: -1, _result: ctor },
        _init: lazyInitializer
      };
    };
    exports2.memo = function(type, compare) {
      return {
        $$typeof: REACT_MEMO_TYPE,
        type,
        compare: void 0 === compare ? null : compare
      };
    };
    exports2.startTransition = function(scope) {
      var prevTransition = ReactSharedInternals.T, currentTransition = {};
      ReactSharedInternals.T = currentTransition;
      try {
        var returnValue = scope(), onStartTransitionFinish = ReactSharedInternals.S;
        null !== onStartTransitionFinish && onStartTransitionFinish(currentTransition, returnValue);
        "object" === typeof returnValue && null !== returnValue && "function" === typeof returnValue.then && returnValue.then(noop, reportGlobalError);
      } catch (error) {
        reportGlobalError(error);
      } finally {
        ReactSharedInternals.T = prevTransition;
      }
    };
    exports2.unstable_useCacheRefresh = function() {
      return ReactSharedInternals.H.useCacheRefresh();
    };
    exports2.use = function(usable) {
      return ReactSharedInternals.H.use(usable);
    };
    exports2.useActionState = function(action, initialState, permalink) {
      return ReactSharedInternals.H.useActionState(action, initialState, permalink);
    };
    exports2.useCallback = function(callback, deps) {
      return ReactSharedInternals.H.useCallback(callback, deps);
    };
    exports2.useContext = function(Context) {
      return ReactSharedInternals.H.useContext(Context);
    };
    exports2.useDebugValue = function() {
    };
    exports2.useDeferredValue = function(value, initialValue) {
      return ReactSharedInternals.H.useDeferredValue(value, initialValue);
    };
    exports2.useEffect = function(create2, createDeps, update) {
      var dispatcher = ReactSharedInternals.H;
      if ("function" === typeof update)
        throw Error(
          "useEffect CRUD overload is not enabled in this build of React."
        );
      return dispatcher.useEffect(create2, createDeps);
    };
    exports2.useId = function() {
      return ReactSharedInternals.H.useId();
    };
    exports2.useImperativeHandle = function(ref, create2, deps) {
      return ReactSharedInternals.H.useImperativeHandle(ref, create2, deps);
    };
    exports2.useInsertionEffect = function(create2, deps) {
      return ReactSharedInternals.H.useInsertionEffect(create2, deps);
    };
    exports2.useLayoutEffect = function(create2, deps) {
      return ReactSharedInternals.H.useLayoutEffect(create2, deps);
    };
    exports2.useMemo = function(create2, deps) {
      return ReactSharedInternals.H.useMemo(create2, deps);
    };
    exports2.useOptimistic = function(passthrough, reducer) {
      return ReactSharedInternals.H.useOptimistic(passthrough, reducer);
    };
    exports2.useReducer = function(reducer, initialArg, init) {
      return ReactSharedInternals.H.useReducer(reducer, initialArg, init);
    };
    exports2.useRef = function(initialValue) {
      return ReactSharedInternals.H.useRef(initialValue);
    };
    exports2.useState = function(initialState) {
      return ReactSharedInternals.H.useState(initialState);
    };
    exports2.useSyncExternalStore = function(subscribe, getSnapshot, getServerSnapshot) {
      return ReactSharedInternals.H.useSyncExternalStore(
        subscribe,
        getSnapshot,
        getServerSnapshot
      );
    };
    exports2.useTransition = function() {
      return ReactSharedInternals.H.useTransition();
    };
    exports2.version = "19.1.0";
  }
});

// node_modules/react/cjs/react.development.js
var require_react_development = __commonJS({
  "node_modules/react/cjs/react.development.js"(exports2, module2) {
    "use strict";
    "production" !== process.env.NODE_ENV && (function() {
      function defineDeprecationWarning(methodName, info) {
        Object.defineProperty(Component.prototype, methodName, {
          get: function() {
            console.warn(
              "%s(...) is deprecated in plain JavaScript React classes. %s",
              info[0],
              info[1]
            );
          }
        });
      }
      function getIteratorFn(maybeIterable) {
        if (null === maybeIterable || "object" !== typeof maybeIterable)
          return null;
        maybeIterable = MAYBE_ITERATOR_SYMBOL && maybeIterable[MAYBE_ITERATOR_SYMBOL] || maybeIterable["@@iterator"];
        return "function" === typeof maybeIterable ? maybeIterable : null;
      }
      function warnNoop(publicInstance, callerName) {
        publicInstance = (publicInstance = publicInstance.constructor) && (publicInstance.displayName || publicInstance.name) || "ReactClass";
        var warningKey = publicInstance + "." + callerName;
        didWarnStateUpdateForUnmountedComponent[warningKey] || (console.error(
          "Can't call %s on a component that is not yet mounted. This is a no-op, but it might indicate a bug in your application. Instead, assign to `this.state` directly or define a `state = {};` class property with the desired state in the %s component.",
          callerName,
          publicInstance
        ), didWarnStateUpdateForUnmountedComponent[warningKey] = true);
      }
      function Component(props, context, updater) {
        this.props = props;
        this.context = context;
        this.refs = emptyObject;
        this.updater = updater || ReactNoopUpdateQueue;
      }
      function ComponentDummy() {
      }
      function PureComponent(props, context, updater) {
        this.props = props;
        this.context = context;
        this.refs = emptyObject;
        this.updater = updater || ReactNoopUpdateQueue;
      }
      function testStringCoercion(value) {
        return "" + value;
      }
      function checkKeyStringCoercion(value) {
        try {
          testStringCoercion(value);
          var JSCompiler_inline_result = false;
        } catch (e) {
          JSCompiler_inline_result = true;
        }
        if (JSCompiler_inline_result) {
          JSCompiler_inline_result = console;
          var JSCompiler_temp_const = JSCompiler_inline_result.error;
          var JSCompiler_inline_result$jscomp$0 = "function" === typeof Symbol && Symbol.toStringTag && value[Symbol.toStringTag] || value.constructor.name || "Object";
          JSCompiler_temp_const.call(
            JSCompiler_inline_result,
            "The provided key is an unsupported type %s. This value must be coerced to a string before using it here.",
            JSCompiler_inline_result$jscomp$0
          );
          return testStringCoercion(value);
        }
      }
      function getComponentNameFromType(type) {
        if (null == type) return null;
        if ("function" === typeof type)
          return type.$$typeof === REACT_CLIENT_REFERENCE ? null : type.displayName || type.name || null;
        if ("string" === typeof type) return type;
        switch (type) {
          case REACT_FRAGMENT_TYPE:
            return "Fragment";
          case REACT_PROFILER_TYPE:
            return "Profiler";
          case REACT_STRICT_MODE_TYPE:
            return "StrictMode";
          case REACT_SUSPENSE_TYPE:
            return "Suspense";
          case REACT_SUSPENSE_LIST_TYPE:
            return "SuspenseList";
          case REACT_ACTIVITY_TYPE:
            return "Activity";
        }
        if ("object" === typeof type)
          switch ("number" === typeof type.tag && console.error(
            "Received an unexpected object in getComponentNameFromType(). This is likely a bug in React. Please file an issue."
          ), type.$$typeof) {
            case REACT_PORTAL_TYPE:
              return "Portal";
            case REACT_CONTEXT_TYPE:
              return (type.displayName || "Context") + ".Provider";
            case REACT_CONSUMER_TYPE:
              return (type._context.displayName || "Context") + ".Consumer";
            case REACT_FORWARD_REF_TYPE:
              var innerType = type.render;
              type = type.displayName;
              type || (type = innerType.displayName || innerType.name || "", type = "" !== type ? "ForwardRef(" + type + ")" : "ForwardRef");
              return type;
            case REACT_MEMO_TYPE:
              return innerType = type.displayName || null, null !== innerType ? innerType : getComponentNameFromType(type.type) || "Memo";
            case REACT_LAZY_TYPE:
              innerType = type._payload;
              type = type._init;
              try {
                return getComponentNameFromType(type(innerType));
              } catch (x) {
              }
          }
        return null;
      }
      function getTaskName(type) {
        if (type === REACT_FRAGMENT_TYPE) return "<>";
        if ("object" === typeof type && null !== type && type.$$typeof === REACT_LAZY_TYPE)
          return "<...>";
        try {
          var name = getComponentNameFromType(type);
          return name ? "<" + name + ">" : "<...>";
        } catch (x) {
          return "<...>";
        }
      }
      function getOwner() {
        var dispatcher = ReactSharedInternals.A;
        return null === dispatcher ? null : dispatcher.getOwner();
      }
      function UnknownOwner() {
        return Error("react-stack-top-frame");
      }
      function hasValidKey(config) {
        if (hasOwnProperty.call(config, "key")) {
          var getter = Object.getOwnPropertyDescriptor(config, "key").get;
          if (getter && getter.isReactWarning) return false;
        }
        return void 0 !== config.key;
      }
      function defineKeyPropWarningGetter(props, displayName) {
        function warnAboutAccessingKey() {
          specialPropKeyWarningShown || (specialPropKeyWarningShown = true, console.error(
            "%s: `key` is not a prop. Trying to access it will result in `undefined` being returned. If you need to access the same value within the child component, you should pass it as a different prop. (https://react.dev/link/special-props)",
            displayName
          ));
        }
        warnAboutAccessingKey.isReactWarning = true;
        Object.defineProperty(props, "key", {
          get: warnAboutAccessingKey,
          configurable: true
        });
      }
      function elementRefGetterWithDeprecationWarning() {
        var componentName = getComponentNameFromType(this.type);
        didWarnAboutElementRef[componentName] || (didWarnAboutElementRef[componentName] = true, console.error(
          "Accessing element.ref was removed in React 19. ref is now a regular prop. It will be removed from the JSX Element type in a future release."
        ));
        componentName = this.props.ref;
        return void 0 !== componentName ? componentName : null;
      }
      function ReactElement(type, key, self, source, owner, props, debugStack, debugTask) {
        self = props.ref;
        type = {
          $$typeof: REACT_ELEMENT_TYPE,
          type,
          key,
          props,
          _owner: owner
        };
        null !== (void 0 !== self ? self : null) ? Object.defineProperty(type, "ref", {
          enumerable: false,
          get: elementRefGetterWithDeprecationWarning
        }) : Object.defineProperty(type, "ref", { enumerable: false, value: null });
        type._store = {};
        Object.defineProperty(type._store, "validated", {
          configurable: false,
          enumerable: false,
          writable: true,
          value: 0
        });
        Object.defineProperty(type, "_debugInfo", {
          configurable: false,
          enumerable: false,
          writable: true,
          value: null
        });
        Object.defineProperty(type, "_debugStack", {
          configurable: false,
          enumerable: false,
          writable: true,
          value: debugStack
        });
        Object.defineProperty(type, "_debugTask", {
          configurable: false,
          enumerable: false,
          writable: true,
          value: debugTask
        });
        Object.freeze && (Object.freeze(type.props), Object.freeze(type));
        return type;
      }
      function cloneAndReplaceKey(oldElement, newKey) {
        newKey = ReactElement(
          oldElement.type,
          newKey,
          void 0,
          void 0,
          oldElement._owner,
          oldElement.props,
          oldElement._debugStack,
          oldElement._debugTask
        );
        oldElement._store && (newKey._store.validated = oldElement._store.validated);
        return newKey;
      }
      function isValidElement(object) {
        return "object" === typeof object && null !== object && object.$$typeof === REACT_ELEMENT_TYPE;
      }
      function escape(key) {
        var escaperLookup = { "=": "=0", ":": "=2" };
        return "$" + key.replace(/[=:]/g, function(match) {
          return escaperLookup[match];
        });
      }
      function getElementKey(element, index) {
        return "object" === typeof element && null !== element && null != element.key ? (checkKeyStringCoercion(element.key), escape("" + element.key)) : index.toString(36);
      }
      function noop$1() {
      }
      function resolveThenable(thenable) {
        switch (thenable.status) {
          case "fulfilled":
            return thenable.value;
          case "rejected":
            throw thenable.reason;
          default:
            switch ("string" === typeof thenable.status ? thenable.then(noop$1, noop$1) : (thenable.status = "pending", thenable.then(
              function(fulfilledValue) {
                "pending" === thenable.status && (thenable.status = "fulfilled", thenable.value = fulfilledValue);
              },
              function(error) {
                "pending" === thenable.status && (thenable.status = "rejected", thenable.reason = error);
              }
            )), thenable.status) {
              case "fulfilled":
                return thenable.value;
              case "rejected":
                throw thenable.reason;
            }
        }
        throw thenable;
      }
      function mapIntoArray(children, array, escapedPrefix, nameSoFar, callback) {
        var type = typeof children;
        if ("undefined" === type || "boolean" === type) children = null;
        var invokeCallback = false;
        if (null === children) invokeCallback = true;
        else
          switch (type) {
            case "bigint":
            case "string":
            case "number":
              invokeCallback = true;
              break;
            case "object":
              switch (children.$$typeof) {
                case REACT_ELEMENT_TYPE:
                case REACT_PORTAL_TYPE:
                  invokeCallback = true;
                  break;
                case REACT_LAZY_TYPE:
                  return invokeCallback = children._init, mapIntoArray(
                    invokeCallback(children._payload),
                    array,
                    escapedPrefix,
                    nameSoFar,
                    callback
                  );
              }
          }
        if (invokeCallback) {
          invokeCallback = children;
          callback = callback(invokeCallback);
          var childKey = "" === nameSoFar ? "." + getElementKey(invokeCallback, 0) : nameSoFar;
          isArrayImpl(callback) ? (escapedPrefix = "", null != childKey && (escapedPrefix = childKey.replace(userProvidedKeyEscapeRegex, "$&/") + "/"), mapIntoArray(callback, array, escapedPrefix, "", function(c) {
            return c;
          })) : null != callback && (isValidElement(callback) && (null != callback.key && (invokeCallback && invokeCallback.key === callback.key || checkKeyStringCoercion(callback.key)), escapedPrefix = cloneAndReplaceKey(
            callback,
            escapedPrefix + (null == callback.key || invokeCallback && invokeCallback.key === callback.key ? "" : ("" + callback.key).replace(
              userProvidedKeyEscapeRegex,
              "$&/"
            ) + "/") + childKey
          ), "" !== nameSoFar && null != invokeCallback && isValidElement(invokeCallback) && null == invokeCallback.key && invokeCallback._store && !invokeCallback._store.validated && (escapedPrefix._store.validated = 2), callback = escapedPrefix), array.push(callback));
          return 1;
        }
        invokeCallback = 0;
        childKey = "" === nameSoFar ? "." : nameSoFar + ":";
        if (isArrayImpl(children))
          for (var i = 0; i < children.length; i++)
            nameSoFar = children[i], type = childKey + getElementKey(nameSoFar, i), invokeCallback += mapIntoArray(
              nameSoFar,
              array,
              escapedPrefix,
              type,
              callback
            );
        else if (i = getIteratorFn(children), "function" === typeof i)
          for (i === children.entries && (didWarnAboutMaps || console.warn(
            "Using Maps as children is not supported. Use an array of keyed ReactElements instead."
          ), didWarnAboutMaps = true), children = i.call(children), i = 0; !(nameSoFar = children.next()).done; )
            nameSoFar = nameSoFar.value, type = childKey + getElementKey(nameSoFar, i++), invokeCallback += mapIntoArray(
              nameSoFar,
              array,
              escapedPrefix,
              type,
              callback
            );
        else if ("object" === type) {
          if ("function" === typeof children.then)
            return mapIntoArray(
              resolveThenable(children),
              array,
              escapedPrefix,
              nameSoFar,
              callback
            );
          array = String(children);
          throw Error(
            "Objects are not valid as a React child (found: " + ("[object Object]" === array ? "object with keys {" + Object.keys(children).join(", ") + "}" : array) + "). If you meant to render a collection of children, use an array instead."
          );
        }
        return invokeCallback;
      }
      function mapChildren(children, func, context) {
        if (null == children) return children;
        var result = [], count = 0;
        mapIntoArray(children, result, "", "", function(child) {
          return func.call(context, child, count++);
        });
        return result;
      }
      function lazyInitializer(payload) {
        if (-1 === payload._status) {
          var ctor = payload._result;
          ctor = ctor();
          ctor.then(
            function(moduleObject) {
              if (0 === payload._status || -1 === payload._status)
                payload._status = 1, payload._result = moduleObject;
            },
            function(error) {
              if (0 === payload._status || -1 === payload._status)
                payload._status = 2, payload._result = error;
            }
          );
          -1 === payload._status && (payload._status = 0, payload._result = ctor);
        }
        if (1 === payload._status)
          return ctor = payload._result, void 0 === ctor && console.error(
            "lazy: Expected the result of a dynamic import() call. Instead received: %s\n\nYour code should look like: \n  const MyComponent = lazy(() => import('./MyComponent'))\n\nDid you accidentally put curly braces around the import?",
            ctor
          ), "default" in ctor || console.error(
            "lazy: Expected the result of a dynamic import() call. Instead received: %s\n\nYour code should look like: \n  const MyComponent = lazy(() => import('./MyComponent'))",
            ctor
          ), ctor.default;
        throw payload._result;
      }
      function resolveDispatcher() {
        var dispatcher = ReactSharedInternals.H;
        null === dispatcher && console.error(
          "Invalid hook call. Hooks can only be called inside of the body of a function component. This could happen for one of the following reasons:\n1. You might have mismatching versions of React and the renderer (such as React DOM)\n2. You might be breaking the Rules of Hooks\n3. You might have more than one copy of React in the same app\nSee https://react.dev/link/invalid-hook-call for tips about how to debug and fix this problem."
        );
        return dispatcher;
      }
      function noop() {
      }
      function enqueueTask(task) {
        if (null === enqueueTaskImpl)
          try {
            var requireString = ("require" + Math.random()).slice(0, 7);
            enqueueTaskImpl = (module2 && module2[requireString]).call(
              module2,
              "timers"
            ).setImmediate;
          } catch (_err) {
            enqueueTaskImpl = function(callback) {
              false === didWarnAboutMessageChannel && (didWarnAboutMessageChannel = true, "undefined" === typeof MessageChannel && console.error(
                "This browser does not have a MessageChannel implementation, so enqueuing tasks via await act(async () => ...) will fail. Please file an issue at https://github.com/facebook/react/issues if you encounter this warning."
              ));
              var channel = new MessageChannel();
              channel.port1.onmessage = callback;
              channel.port2.postMessage(void 0);
            };
          }
        return enqueueTaskImpl(task);
      }
      function aggregateErrors(errors) {
        return 1 < errors.length && "function" === typeof AggregateError ? new AggregateError(errors) : errors[0];
      }
      function popActScope(prevActQueue, prevActScopeDepth) {
        prevActScopeDepth !== actScopeDepth - 1 && console.error(
          "You seem to have overlapping act() calls, this is not supported. Be sure to await previous act() calls before making a new one. "
        );
        actScopeDepth = prevActScopeDepth;
      }
      function recursivelyFlushAsyncActWork(returnValue, resolve, reject) {
        var queue = ReactSharedInternals.actQueue;
        if (null !== queue)
          if (0 !== queue.length)
            try {
              flushActQueue(queue);
              enqueueTask(function() {
                return recursivelyFlushAsyncActWork(returnValue, resolve, reject);
              });
              return;
            } catch (error) {
              ReactSharedInternals.thrownErrors.push(error);
            }
          else ReactSharedInternals.actQueue = null;
        0 < ReactSharedInternals.thrownErrors.length ? (queue = aggregateErrors(ReactSharedInternals.thrownErrors), ReactSharedInternals.thrownErrors.length = 0, reject(queue)) : resolve(returnValue);
      }
      function flushActQueue(queue) {
        if (!isFlushing) {
          isFlushing = true;
          var i = 0;
          try {
            for (; i < queue.length; i++) {
              var callback = queue[i];
              do {
                ReactSharedInternals.didUsePromise = false;
                var continuation = callback(false);
                if (null !== continuation) {
                  if (ReactSharedInternals.didUsePromise) {
                    queue[i] = callback;
                    queue.splice(0, i);
                    return;
                  }
                  callback = continuation;
                } else break;
              } while (1);
            }
            queue.length = 0;
          } catch (error) {
            queue.splice(0, i + 1), ReactSharedInternals.thrownErrors.push(error);
          } finally {
            isFlushing = false;
          }
        }
      }
      "undefined" !== typeof __REACT_DEVTOOLS_GLOBAL_HOOK__ && "function" === typeof __REACT_DEVTOOLS_GLOBAL_HOOK__.registerInternalModuleStart && __REACT_DEVTOOLS_GLOBAL_HOOK__.registerInternalModuleStart(Error());
      var REACT_ELEMENT_TYPE = /* @__PURE__ */ Symbol.for("react.transitional.element"), REACT_PORTAL_TYPE = /* @__PURE__ */ Symbol.for("react.portal"), REACT_FRAGMENT_TYPE = /* @__PURE__ */ Symbol.for("react.fragment"), REACT_STRICT_MODE_TYPE = /* @__PURE__ */ Symbol.for("react.strict_mode"), REACT_PROFILER_TYPE = /* @__PURE__ */ Symbol.for("react.profiler");
      /* @__PURE__ */ Symbol.for("react.provider");
      var REACT_CONSUMER_TYPE = /* @__PURE__ */ Symbol.for("react.consumer"), REACT_CONTEXT_TYPE = /* @__PURE__ */ Symbol.for("react.context"), REACT_FORWARD_REF_TYPE = /* @__PURE__ */ Symbol.for("react.forward_ref"), REACT_SUSPENSE_TYPE = /* @__PURE__ */ Symbol.for("react.suspense"), REACT_SUSPENSE_LIST_TYPE = /* @__PURE__ */ Symbol.for("react.suspense_list"), REACT_MEMO_TYPE = /* @__PURE__ */ Symbol.for("react.memo"), REACT_LAZY_TYPE = /* @__PURE__ */ Symbol.for("react.lazy"), REACT_ACTIVITY_TYPE = /* @__PURE__ */ Symbol.for("react.activity"), MAYBE_ITERATOR_SYMBOL = Symbol.iterator, didWarnStateUpdateForUnmountedComponent = {}, ReactNoopUpdateQueue = {
        isMounted: function() {
          return false;
        },
        enqueueForceUpdate: function(publicInstance) {
          warnNoop(publicInstance, "forceUpdate");
        },
        enqueueReplaceState: function(publicInstance) {
          warnNoop(publicInstance, "replaceState");
        },
        enqueueSetState: function(publicInstance) {
          warnNoop(publicInstance, "setState");
        }
      }, assign = Object.assign, emptyObject = {};
      Object.freeze(emptyObject);
      Component.prototype.isReactComponent = {};
      Component.prototype.setState = function(partialState, callback) {
        if ("object" !== typeof partialState && "function" !== typeof partialState && null != partialState)
          throw Error(
            "takes an object of state variables to update or a function which returns an object of state variables."
          );
        this.updater.enqueueSetState(this, partialState, callback, "setState");
      };
      Component.prototype.forceUpdate = function(callback) {
        this.updater.enqueueForceUpdate(this, callback, "forceUpdate");
      };
      var deprecatedAPIs = {
        isMounted: [
          "isMounted",
          "Instead, make sure to clean up subscriptions and pending requests in componentWillUnmount to prevent memory leaks."
        ],
        replaceState: [
          "replaceState",
          "Refactor your code to use setState instead (see https://github.com/facebook/react/issues/3236)."
        ]
      }, fnName;
      for (fnName in deprecatedAPIs)
        deprecatedAPIs.hasOwnProperty(fnName) && defineDeprecationWarning(fnName, deprecatedAPIs[fnName]);
      ComponentDummy.prototype = Component.prototype;
      deprecatedAPIs = PureComponent.prototype = new ComponentDummy();
      deprecatedAPIs.constructor = PureComponent;
      assign(deprecatedAPIs, Component.prototype);
      deprecatedAPIs.isPureReactComponent = true;
      var isArrayImpl = Array.isArray, REACT_CLIENT_REFERENCE = /* @__PURE__ */ Symbol.for("react.client.reference"), ReactSharedInternals = {
        H: null,
        A: null,
        T: null,
        S: null,
        V: null,
        actQueue: null,
        isBatchingLegacy: false,
        didScheduleLegacyUpdate: false,
        didUsePromise: false,
        thrownErrors: [],
        getCurrentStack: null,
        recentlyCreatedOwnerStacks: 0
      }, hasOwnProperty = Object.prototype.hasOwnProperty, createTask = console.createTask ? console.createTask : function() {
        return null;
      };
      deprecatedAPIs = {
        "react-stack-bottom-frame": function(callStackForError) {
          return callStackForError();
        }
      };
      var specialPropKeyWarningShown, didWarnAboutOldJSXRuntime;
      var didWarnAboutElementRef = {};
      var unknownOwnerDebugStack = deprecatedAPIs["react-stack-bottom-frame"].bind(deprecatedAPIs, UnknownOwner)();
      var unknownOwnerDebugTask = createTask(getTaskName(UnknownOwner));
      var didWarnAboutMaps = false, userProvidedKeyEscapeRegex = /\/+/g, reportGlobalError = "function" === typeof reportError ? reportError : function(error) {
        if ("object" === typeof window && "function" === typeof window.ErrorEvent) {
          var event = new window.ErrorEvent("error", {
            bubbles: true,
            cancelable: true,
            message: "object" === typeof error && null !== error && "string" === typeof error.message ? String(error.message) : String(error),
            error
          });
          if (!window.dispatchEvent(event)) return;
        } else if ("object" === typeof process && "function" === typeof process.emit) {
          process.emit("uncaughtException", error);
          return;
        }
        console.error(error);
      }, didWarnAboutMessageChannel = false, enqueueTaskImpl = null, actScopeDepth = 0, didWarnNoAwaitAct = false, isFlushing = false, queueSeveralMicrotasks = "function" === typeof queueMicrotask ? function(callback) {
        queueMicrotask(function() {
          return queueMicrotask(callback);
        });
      } : enqueueTask;
      deprecatedAPIs = Object.freeze({
        __proto__: null,
        c: function(size) {
          return resolveDispatcher().useMemoCache(size);
        }
      });
      exports2.Children = {
        map: mapChildren,
        forEach: function(children, forEachFunc, forEachContext) {
          mapChildren(
            children,
            function() {
              forEachFunc.apply(this, arguments);
            },
            forEachContext
          );
        },
        count: function(children) {
          var n = 0;
          mapChildren(children, function() {
            n++;
          });
          return n;
        },
        toArray: function(children) {
          return mapChildren(children, function(child) {
            return child;
          }) || [];
        },
        only: function(children) {
          if (!isValidElement(children))
            throw Error(
              "React.Children.only expected to receive a single React element child."
            );
          return children;
        }
      };
      exports2.Component = Component;
      exports2.Fragment = REACT_FRAGMENT_TYPE;
      exports2.Profiler = REACT_PROFILER_TYPE;
      exports2.PureComponent = PureComponent;
      exports2.StrictMode = REACT_STRICT_MODE_TYPE;
      exports2.Suspense = REACT_SUSPENSE_TYPE;
      exports2.__CLIENT_INTERNALS_DO_NOT_USE_OR_WARN_USERS_THEY_CANNOT_UPGRADE = ReactSharedInternals;
      exports2.__COMPILER_RUNTIME = deprecatedAPIs;
      exports2.act = function(callback) {
        var prevActQueue = ReactSharedInternals.actQueue, prevActScopeDepth = actScopeDepth;
        actScopeDepth++;
        var queue = ReactSharedInternals.actQueue = null !== prevActQueue ? prevActQueue : [], didAwaitActCall = false;
        try {
          var result = callback();
        } catch (error) {
          ReactSharedInternals.thrownErrors.push(error);
        }
        if (0 < ReactSharedInternals.thrownErrors.length)
          throw popActScope(prevActQueue, prevActScopeDepth), callback = aggregateErrors(ReactSharedInternals.thrownErrors), ReactSharedInternals.thrownErrors.length = 0, callback;
        if (null !== result && "object" === typeof result && "function" === typeof result.then) {
          var thenable = result;
          queueSeveralMicrotasks(function() {
            didAwaitActCall || didWarnNoAwaitAct || (didWarnNoAwaitAct = true, console.error(
              "You called act(async () => ...) without await. This could lead to unexpected testing behaviour, interleaving multiple act calls and mixing their scopes. You should - await act(async () => ...);"
            ));
          });
          return {
            then: function(resolve, reject) {
              didAwaitActCall = true;
              thenable.then(
                function(returnValue) {
                  popActScope(prevActQueue, prevActScopeDepth);
                  if (0 === prevActScopeDepth) {
                    try {
                      flushActQueue(queue), enqueueTask(function() {
                        return recursivelyFlushAsyncActWork(
                          returnValue,
                          resolve,
                          reject
                        );
                      });
                    } catch (error$0) {
                      ReactSharedInternals.thrownErrors.push(error$0);
                    }
                    if (0 < ReactSharedInternals.thrownErrors.length) {
                      var _thrownError = aggregateErrors(
                        ReactSharedInternals.thrownErrors
                      );
                      ReactSharedInternals.thrownErrors.length = 0;
                      reject(_thrownError);
                    }
                  } else resolve(returnValue);
                },
                function(error) {
                  popActScope(prevActQueue, prevActScopeDepth);
                  0 < ReactSharedInternals.thrownErrors.length ? (error = aggregateErrors(
                    ReactSharedInternals.thrownErrors
                  ), ReactSharedInternals.thrownErrors.length = 0, reject(error)) : reject(error);
                }
              );
            }
          };
        }
        var returnValue$jscomp$0 = result;
        popActScope(prevActQueue, prevActScopeDepth);
        0 === prevActScopeDepth && (flushActQueue(queue), 0 !== queue.length && queueSeveralMicrotasks(function() {
          didAwaitActCall || didWarnNoAwaitAct || (didWarnNoAwaitAct = true, console.error(
            "A component suspended inside an `act` scope, but the `act` call was not awaited. When testing React components that depend on asynchronous data, you must await the result:\n\nawait act(() => ...)"
          ));
        }), ReactSharedInternals.actQueue = null);
        if (0 < ReactSharedInternals.thrownErrors.length)
          throw callback = aggregateErrors(ReactSharedInternals.thrownErrors), ReactSharedInternals.thrownErrors.length = 0, callback;
        return {
          then: function(resolve, reject) {
            didAwaitActCall = true;
            0 === prevActScopeDepth ? (ReactSharedInternals.actQueue = queue, enqueueTask(function() {
              return recursivelyFlushAsyncActWork(
                returnValue$jscomp$0,
                resolve,
                reject
              );
            })) : resolve(returnValue$jscomp$0);
          }
        };
      };
      exports2.cache = function(fn) {
        return function() {
          return fn.apply(null, arguments);
        };
      };
      exports2.captureOwnerStack = function() {
        var getCurrentStack = ReactSharedInternals.getCurrentStack;
        return null === getCurrentStack ? null : getCurrentStack();
      };
      exports2.cloneElement = function(element, config, children) {
        if (null === element || void 0 === element)
          throw Error(
            "The argument must be a React element, but you passed " + element + "."
          );
        var props = assign({}, element.props), key = element.key, owner = element._owner;
        if (null != config) {
          var JSCompiler_inline_result;
          a: {
            if (hasOwnProperty.call(config, "ref") && (JSCompiler_inline_result = Object.getOwnPropertyDescriptor(
              config,
              "ref"
            ).get) && JSCompiler_inline_result.isReactWarning) {
              JSCompiler_inline_result = false;
              break a;
            }
            JSCompiler_inline_result = void 0 !== config.ref;
          }
          JSCompiler_inline_result && (owner = getOwner());
          hasValidKey(config) && (checkKeyStringCoercion(config.key), key = "" + config.key);
          for (propName in config)
            !hasOwnProperty.call(config, propName) || "key" === propName || "__self" === propName || "__source" === propName || "ref" === propName && void 0 === config.ref || (props[propName] = config[propName]);
        }
        var propName = arguments.length - 2;
        if (1 === propName) props.children = children;
        else if (1 < propName) {
          JSCompiler_inline_result = Array(propName);
          for (var i = 0; i < propName; i++)
            JSCompiler_inline_result[i] = arguments[i + 2];
          props.children = JSCompiler_inline_result;
        }
        props = ReactElement(
          element.type,
          key,
          void 0,
          void 0,
          owner,
          props,
          element._debugStack,
          element._debugTask
        );
        for (key = 2; key < arguments.length; key++)
          owner = arguments[key], isValidElement(owner) && owner._store && (owner._store.validated = 1);
        return props;
      };
      exports2.createContext = function(defaultValue) {
        defaultValue = {
          $$typeof: REACT_CONTEXT_TYPE,
          _currentValue: defaultValue,
          _currentValue2: defaultValue,
          _threadCount: 0,
          Provider: null,
          Consumer: null
        };
        defaultValue.Provider = defaultValue;
        defaultValue.Consumer = {
          $$typeof: REACT_CONSUMER_TYPE,
          _context: defaultValue
        };
        defaultValue._currentRenderer = null;
        defaultValue._currentRenderer2 = null;
        return defaultValue;
      };
      exports2.createElement = function(type, config, children) {
        for (var i = 2; i < arguments.length; i++) {
          var node = arguments[i];
          isValidElement(node) && node._store && (node._store.validated = 1);
        }
        i = {};
        node = null;
        if (null != config)
          for (propName in didWarnAboutOldJSXRuntime || !("__self" in config) || "key" in config || (didWarnAboutOldJSXRuntime = true, console.warn(
            "Your app (or one of its dependencies) is using an outdated JSX transform. Update to the modern JSX transform for faster performance: https://react.dev/link/new-jsx-transform"
          )), hasValidKey(config) && (checkKeyStringCoercion(config.key), node = "" + config.key), config)
            hasOwnProperty.call(config, propName) && "key" !== propName && "__self" !== propName && "__source" !== propName && (i[propName] = config[propName]);
        var childrenLength = arguments.length - 2;
        if (1 === childrenLength) i.children = children;
        else if (1 < childrenLength) {
          for (var childArray = Array(childrenLength), _i = 0; _i < childrenLength; _i++)
            childArray[_i] = arguments[_i + 2];
          Object.freeze && Object.freeze(childArray);
          i.children = childArray;
        }
        if (type && type.defaultProps)
          for (propName in childrenLength = type.defaultProps, childrenLength)
            void 0 === i[propName] && (i[propName] = childrenLength[propName]);
        node && defineKeyPropWarningGetter(
          i,
          "function" === typeof type ? type.displayName || type.name || "Unknown" : type
        );
        var propName = 1e4 > ReactSharedInternals.recentlyCreatedOwnerStacks++;
        return ReactElement(
          type,
          node,
          void 0,
          void 0,
          getOwner(),
          i,
          propName ? Error("react-stack-top-frame") : unknownOwnerDebugStack,
          propName ? createTask(getTaskName(type)) : unknownOwnerDebugTask
        );
      };
      exports2.createRef = function() {
        var refObject = { current: null };
        Object.seal(refObject);
        return refObject;
      };
      exports2.forwardRef = function(render) {
        null != render && render.$$typeof === REACT_MEMO_TYPE ? console.error(
          "forwardRef requires a render function but received a `memo` component. Instead of forwardRef(memo(...)), use memo(forwardRef(...))."
        ) : "function" !== typeof render ? console.error(
          "forwardRef requires a render function but was given %s.",
          null === render ? "null" : typeof render
        ) : 0 !== render.length && 2 !== render.length && console.error(
          "forwardRef render functions accept exactly two parameters: props and ref. %s",
          1 === render.length ? "Did you forget to use the ref parameter?" : "Any additional parameter will be undefined."
        );
        null != render && null != render.defaultProps && console.error(
          "forwardRef render functions do not support defaultProps. Did you accidentally pass a React component?"
        );
        var elementType = { $$typeof: REACT_FORWARD_REF_TYPE, render }, ownName;
        Object.defineProperty(elementType, "displayName", {
          enumerable: false,
          configurable: true,
          get: function() {
            return ownName;
          },
          set: function(name) {
            ownName = name;
            render.name || render.displayName || (Object.defineProperty(render, "name", { value: name }), render.displayName = name);
          }
        });
        return elementType;
      };
      exports2.isValidElement = isValidElement;
      exports2.lazy = function(ctor) {
        return {
          $$typeof: REACT_LAZY_TYPE,
          _payload: { _status: -1, _result: ctor },
          _init: lazyInitializer
        };
      };
      exports2.memo = function(type, compare) {
        null == type && console.error(
          "memo: The first argument must be a component. Instead received: %s",
          null === type ? "null" : typeof type
        );
        compare = {
          $$typeof: REACT_MEMO_TYPE,
          type,
          compare: void 0 === compare ? null : compare
        };
        var ownName;
        Object.defineProperty(compare, "displayName", {
          enumerable: false,
          configurable: true,
          get: function() {
            return ownName;
          },
          set: function(name) {
            ownName = name;
            type.name || type.displayName || (Object.defineProperty(type, "name", { value: name }), type.displayName = name);
          }
        });
        return compare;
      };
      exports2.startTransition = function(scope) {
        var prevTransition = ReactSharedInternals.T, currentTransition = {};
        ReactSharedInternals.T = currentTransition;
        currentTransition._updatedFibers = /* @__PURE__ */ new Set();
        try {
          var returnValue = scope(), onStartTransitionFinish = ReactSharedInternals.S;
          null !== onStartTransitionFinish && onStartTransitionFinish(currentTransition, returnValue);
          "object" === typeof returnValue && null !== returnValue && "function" === typeof returnValue.then && returnValue.then(noop, reportGlobalError);
        } catch (error) {
          reportGlobalError(error);
        } finally {
          null === prevTransition && currentTransition._updatedFibers && (scope = currentTransition._updatedFibers.size, currentTransition._updatedFibers.clear(), 10 < scope && console.warn(
            "Detected a large number of updates inside startTransition. If this is due to a subscription please re-write it to use React provided hooks. Otherwise concurrent mode guarantees are off the table."
          )), ReactSharedInternals.T = prevTransition;
        }
      };
      exports2.unstable_useCacheRefresh = function() {
        return resolveDispatcher().useCacheRefresh();
      };
      exports2.use = function(usable) {
        return resolveDispatcher().use(usable);
      };
      exports2.useActionState = function(action, initialState, permalink) {
        return resolveDispatcher().useActionState(
          action,
          initialState,
          permalink
        );
      };
      exports2.useCallback = function(callback, deps) {
        return resolveDispatcher().useCallback(callback, deps);
      };
      exports2.useContext = function(Context) {
        var dispatcher = resolveDispatcher();
        Context.$$typeof === REACT_CONSUMER_TYPE && console.error(
          "Calling useContext(Context.Consumer) is not supported and will cause bugs. Did you mean to call useContext(Context) instead?"
        );
        return dispatcher.useContext(Context);
      };
      exports2.useDebugValue = function(value, formatterFn) {
        return resolveDispatcher().useDebugValue(value, formatterFn);
      };
      exports2.useDeferredValue = function(value, initialValue) {
        return resolveDispatcher().useDeferredValue(value, initialValue);
      };
      exports2.useEffect = function(create2, createDeps, update) {
        null == create2 && console.warn(
          "React Hook useEffect requires an effect callback. Did you forget to pass a callback to the hook?"
        );
        var dispatcher = resolveDispatcher();
        if ("function" === typeof update)
          throw Error(
            "useEffect CRUD overload is not enabled in this build of React."
          );
        return dispatcher.useEffect(create2, createDeps);
      };
      exports2.useId = function() {
        return resolveDispatcher().useId();
      };
      exports2.useImperativeHandle = function(ref, create2, deps) {
        return resolveDispatcher().useImperativeHandle(ref, create2, deps);
      };
      exports2.useInsertionEffect = function(create2, deps) {
        null == create2 && console.warn(
          "React Hook useInsertionEffect requires an effect callback. Did you forget to pass a callback to the hook?"
        );
        return resolveDispatcher().useInsertionEffect(create2, deps);
      };
      exports2.useLayoutEffect = function(create2, deps) {
        null == create2 && console.warn(
          "React Hook useLayoutEffect requires an effect callback. Did you forget to pass a callback to the hook?"
        );
        return resolveDispatcher().useLayoutEffect(create2, deps);
      };
      exports2.useMemo = function(create2, deps) {
        return resolveDispatcher().useMemo(create2, deps);
      };
      exports2.useOptimistic = function(passthrough, reducer) {
        return resolveDispatcher().useOptimistic(passthrough, reducer);
      };
      exports2.useReducer = function(reducer, initialArg, init) {
        return resolveDispatcher().useReducer(reducer, initialArg, init);
      };
      exports2.useRef = function(initialValue) {
        return resolveDispatcher().useRef(initialValue);
      };
      exports2.useState = function(initialState) {
        return resolveDispatcher().useState(initialState);
      };
      exports2.useSyncExternalStore = function(subscribe, getSnapshot, getServerSnapshot) {
        return resolveDispatcher().useSyncExternalStore(
          subscribe,
          getSnapshot,
          getServerSnapshot
        );
      };
      exports2.useTransition = function() {
        return resolveDispatcher().useTransition();
      };
      exports2.version = "19.1.0";
      "undefined" !== typeof __REACT_DEVTOOLS_GLOBAL_HOOK__ && "function" === typeof __REACT_DEVTOOLS_GLOBAL_HOOK__.registerInternalModuleStop && __REACT_DEVTOOLS_GLOBAL_HOOK__.registerInternalModuleStop(Error());
    })();
  }
});

// node_modules/react/index.js
var require_react = __commonJS({
  "node_modules/react/index.js"(exports2, module2) {
    "use strict";
    if (process.env.NODE_ENV === "production") {
      module2.exports = require_react_production();
    } else {
      module2.exports = require_react_development();
    }
  }
});

// node_modules/zustand/esm/react.mjs
function useStore(api2, selector = identity) {
  const slice = import_react.default.useSyncExternalStore(
    api2.subscribe,
    import_react.default.useCallback(() => selector(api2.getState()), [api2, selector]),
    import_react.default.useCallback(() => selector(api2.getInitialState()), [api2, selector])
  );
  import_react.default.useDebugValue(slice);
  return slice;
}
var import_react, identity, createImpl, create;
var init_react = __esm({
  "node_modules/zustand/esm/react.mjs"() {
    import_react = __toESM(require_react(), 1);
    init_vanilla();
    identity = (arg) => arg;
    createImpl = (createState) => {
      const api2 = createStore(createState);
      const useBoundStore = (selector) => useStore(api2, selector);
      Object.assign(useBoundStore, api2);
      return useBoundStore;
    };
    create = ((createState) => createState ? createImpl(createState) : createImpl);
  }
});

// node_modules/zustand/esm/index.mjs
var init_esm = __esm({
  "node_modules/zustand/esm/index.mjs"() {
    init_vanilla();
    init_react();
  }
});

// src/store/auth.ts
var auth_exports = {};
__export(auth_exports, {
  useAuthStore: () => useAuthStore
});
var import_async_storage, useAuthStore;
var init_auth = __esm({
  "src/store/auth.ts"() {
    "use strict";
    init_api();
    import_async_storage = __toESM(require("@react-native-async-storage/async-storage"));
    init_esm();
    useAuthStore = create((set, get) => ({
      token: null,
      user: null,
      isAuthenticated: false,
      isChecking: true,
      error: null,
      savedIdentifier: "",
      initialStep: "identify",
      pinLoginAllowed: false,
      clearError: () => set({ error: null }),
      setError: (msg) => set({ error: msg }),
      checkSession: async () => {
        set({ isChecking: true });
        try {
          const token = await import_async_storage.default.getItem("auth_token");
          const identifier = await import_async_storage.default.getItem("user_identifier");
          const lastLoginStr = await import_async_storage.default.getItem("last_login_time");
          if (token && identifier && lastLoginStr) {
            const lastLogin = parseInt(lastLoginStr, 10);
            const fiveMinutes = 5 * 60 * 1e3;
            const now = Date.now();
            if (now - lastLogin < fiveMinutes) {
              try {
                const response = await api.get("/users/me", {
                  headers: { Authorization: `Bearer ${token}` }
                });
                const userPayload = response.data?.data || response.data;
                set({
                  token,
                  user: userPayload,
                  savedIdentifier: identifier,
                  initialStep: "pin-login",
                  // Automatically open PIN screen
                  pinLoginAllowed: true,
                  isAuthenticated: false,
                  // Force them to enter PIN
                  isChecking: false
                });
                return;
              } catch (profileErr) {
                console.warn("Token validation failed, force re-auth", profileErr);
              }
            } else {
              console.log("Session expired (> 5 min), requiring OTP");
            }
          }
        } catch (e) {
          console.warn("Session check failed", e);
        }
        await import_async_storage.default.removeItem("auth_token");
        const savedId = await import_async_storage.default.getItem("user_identifier") || "";
        set({
          token: null,
          user: null,
          isAuthenticated: false,
          isChecking: false,
          savedIdentifier: savedId,
          initialStep: "identify",
          pinLoginAllowed: false
        });
      },
      login: async (email, password) => {
        set({ error: null });
        try {
          const normalizedEmail = email.trim().toLowerCase();
          const response = await api.post("/auth/login", {
            email: normalizedEmail,
            password
          });
          console.log("[API Login Response]", response.data);
          const payload = response.data?.data || response.data;
          const { user, tokens } = payload || {};
          const access_token = tokens?.access_token;
          if (!access_token) {
            throw new Error("No access token received from server");
          }
          await import_async_storage.default.setItem("auth_token", access_token);
          await import_async_storage.default.setItem("user_identifier", normalizedEmail);
          await import_async_storage.default.setItem("last_login_time", Date.now().toString());
          set({ token: access_token, user, isAuthenticated: true });
          return true;
        } catch (err) {
          console.error("[API Login Error]", {
            message: err.message,
            status: err.response?.status,
            data: err.response?.data
          });
          const errMsg = err.response?.data?.error?.message || err.response?.data?.message || "Login failed";
          set({
            error: typeof errMsg === "string" ? errMsg : JSON.stringify(errMsg)
          });
          return false;
        }
      },
      register: async (userData) => {
        set({ error: null });
        try {
          await api.post("/auth/register", userData);
          return true;
        } catch (err) {
          console.error("[API Register Error]", {
            message: err.message,
            status: err.response?.status,
            data: err.response?.data
          });
          const errMsg = err.response?.data?.error?.message || err.response?.data?.message || "Registration failed";
          set({
            error: typeof errMsg === "string" ? errMsg : JSON.stringify(errMsg)
          });
          return false;
        }
      },
      logout: async () => {
        await import_async_storage.default.multiRemove([
          "auth_token",
          "user_identifier",
          "last_login_time"
        ]);
        set({
          token: null,
          user: null,
          isAuthenticated: false,
          savedIdentifier: "",
          initialStep: "identify",
          pinLoginAllowed: false
        });
      },
      loginDemoUser: async () => {
        set({ isChecking: true, error: null });
        const demoEmail = "demo.user@gmail.com";
        const demoPassword = "Password123!";
        const demoName = "Demo User";
        try {
          let success = await get().login(demoEmail, demoPassword);
          if (!success) {
            success = await get().register({
              name: demoName,
              email: demoEmail,
              password: demoPassword,
              phone: "+919876543210",
              currency: "INR"
            });
          }
          if (success) {
            const token = get().token;
            const headers = { Authorization: `Bearer ${token}` };
            const accountsRes = await api.get("/accounts", { headers });
            const accountsData = accountsRes.data?.data || accountsRes.data;
            let accounts = Array.isArray(accountsData) ? accountsData : [];
            if (accounts.length === 0) {
              const hdfcRes = await api.post(
                "/accounts",
                {
                  account_name: "HDFC Salary",
                  account_type: "checking",
                  bank_name: "HDFC Bank",
                  last4: "1234",
                  balance: 2e7
                  // ₹2,00,000.00 (in paisa)
                },
                { headers }
              );
              const sbiRes = await api.post(
                "/accounts",
                {
                  account_name: "SBI Savings",
                  account_type: "savings",
                  bank_name: "State Bank of India",
                  last4: "5678",
                  balance: 3e6
                  // ₹30,000.00 (in paisa)
                },
                { headers }
              );
              const hdfc = hdfcRes.data?.data || hdfcRes.data;
              const sbi = sbiRes.data?.data || sbiRes.data;
              const categoriesRes = await api.get("/categories", { headers });
              const categoriesData = categoriesRes.data?.data || categoriesRes.data;
              let categories = Array.isArray(categoriesData) ? categoriesData : [];
              let salaryCat = categories.find(
                (c) => c.name.toLowerCase() === "salary"
              );
              let rechargeCat = categories.find(
                (c) => c.name.toLowerCase() === "recharge" || c.name.toLowerCase() === "bills" || c.name.toLowerCase() === "utilities"
              );
              if (!rechargeCat) {
                const rcRes = await api.post(
                  "/categories",
                  { name: "Recharge" },
                  { headers }
                );
                rechargeCat = rcRes.data?.data || rcRes.data;
              }
              if (!salaryCat) {
                const salRes = await api.post(
                  "/categories",
                  { name: "Salary" },
                  { headers }
                );
                salaryCat = salRes.data?.data || salRes.data;
              }
              const txRes = await api.get("/transactions", { headers });
              const txData = txRes.data?.data || txRes.data;
              const transactionsList = txData?.items || txData || [];
              if (transactionsList.length === 0) {
                await api.post(
                  "/transactions",
                  {
                    account_id: hdfc.id,
                    category_id: salaryCat.id,
                    amount: 3e6,
                    // ₹30,000.00 in paisa
                    type: "income",
                    merchant_name: "Jan month salary",
                    transaction_date: (/* @__PURE__ */ new Date()).toISOString(),
                    note: "Monthly salary credit"
                  },
                  { headers }
                );
                await api.post(
                  "/transactions",
                  {
                    account_id: sbi.id,
                    category_id: rechargeCat.id,
                    amount: 35e3,
                    // ₹350.00 in paisa
                    type: "expense",
                    merchant_name: "Mobile recharge",
                    transaction_date: (/* @__PURE__ */ new Date()).toISOString(),
                    note: "Jio prepaid plan"
                  },
                  { headers }
                );
                await api.post(
                  "/transactions",
                  {
                    account_id: sbi.id,
                    category_id: rechargeCat.id,
                    amount: 35e3,
                    // ₹350.00 in paisa
                    type: "expense",
                    merchant_name: "Mobile recharge",
                    transaction_date: (/* @__PURE__ */ new Date()).toISOString(),
                    note: "SBI mobile top-up"
                  },
                  { headers }
                );
              }
            }
          }
        } catch (err) {
          console.error("Demo login or seeding failed", err);
          set({ error: "Failed to initialize demo account" });
        } finally {
          set({ isChecking: false });
        }
      },
      sendOtp: async (identifier, purpose = "auth") => {
        set({ error: null });
        try {
          const email = identifier.trim().toLowerCase();
          const payload = { email };
          console.log("[API Send OTP Request Payload]", { ...payload, purpose });
          const response = await api.post("/auth/send-otp", {
            ...payload,
            purpose
          });
          console.log("[API Send OTP Success Response]", response.data);
          const data = response.data?.data || response.data;
          return { success: true, otp: data?.otp };
        } catch (err) {
          console.error("[API Send OTP Error details]", {
            message: err.message,
            status: err.response?.status,
            data: err.response?.data
          });
          const errMsg = err.response?.data?.error?.message || err.response?.data?.message || "Failed to send OTP";
          set({
            error: typeof errMsg === "string" ? errMsg : JSON.stringify(errMsg)
          });
          return { success: false };
        }
      },
      verifyOtp: async (identifier, otp, purpose = "auth") => {
        set({ error: null });
        try {
          const payload = { email: identifier.trim().toLowerCase() };
          const response = await api.post("/auth/verify-otp", {
            ...payload,
            otp,
            purpose
          });
          const data = response.data?.data || response.data;
          return {
            otp_token: data?.otp_token || null,
            user_exists: !!data?.user_exists,
            has_pin: !!data?.has_pin
          };
        } catch (err) {
          console.error("[API Verify OTP Error]", {
            message: err.message,
            status: err.response?.status,
            data: err.response?.data
          });
          const rawErrMsg = err.response?.data?.error?.message || err.response?.data?.message || "Invalid or expired OTP";
          const normalizedErrMsg = Array.isArray(rawErrMsg) ? rawErrMsg.join(", ") : String(rawErrMsg);
          const isBackendOtpLengthMismatch = /6-digit/i.test(normalizedErrMsg);
          set({
            error: isBackendOtpLengthMismatch ? "Server is still validating a 4-digit OTP. Please update the backend to generate and verify 6-digit OTP codes." : normalizedErrMsg
          });
          return null;
        }
      },
      setPin: async (otpToken, pin) => {
        set({ error: null });
        try {
          const response = await api.post("/auth/set-pin", {
            otp_token: otpToken,
            pin
          });
          const data = response.data?.data || response.data;
          const { user, tokens } = data || {};
          const access_token = tokens?.access_token;
          if (!access_token) {
            throw new Error("No access token received from server");
          }
          const identifier = user?.email || user?.phone || "";
          const normalizedIdentifier = identifier.trim().toLowerCase();
          await import_async_storage.default.setItem("auth_token", access_token);
          await import_async_storage.default.setItem("user_identifier", normalizedIdentifier);
          await import_async_storage.default.setItem("last_login_time", Date.now().toString());
          set({
            token: access_token,
            user,
            isAuthenticated: true,
            savedIdentifier: normalizedIdentifier,
            pinLoginAllowed: true
          });
          return true;
        } catch (err) {
          console.error("[API Set PIN Error]", {
            message: err.message,
            status: err.response?.status,
            data: err.response?.data
          });
          const errMsg = err.response?.data?.error?.message || err.response?.data?.message || "Failed to set PIN";
          set({
            error: typeof errMsg === "string" ? errMsg : JSON.stringify(errMsg)
          });
          return false;
        }
      },
      loginWithPin: async (identifier, pin) => {
        set({ error: null });
        try {
          const normalizedIdentifier = identifier.trim().toLowerCase();
          const payload = { email: normalizedIdentifier };
          const response = await api.post("/auth/login-with-pin", {
            ...payload,
            pin
          });
          const data = response.data?.data || response.data;
          const { user, tokens } = data || {};
          const access_token = tokens?.access_token;
          if (!access_token) {
            throw new Error("No access token received from server");
          }
          await import_async_storage.default.setItem("auth_token", access_token);
          await import_async_storage.default.setItem("user_identifier", normalizedIdentifier);
          await import_async_storage.default.setItem("last_login_time", Date.now().toString());
          set({
            token: access_token,
            user,
            isAuthenticated: true,
            savedIdentifier: normalizedIdentifier,
            pinLoginAllowed: true
          });
          return true;
        } catch (err) {
          console.error("[API Login with PIN Error]", {
            message: err.message,
            status: err.response?.status,
            data: err.response?.data
          });
          const errMsg = err.response?.data?.error?.message || err.response?.data?.message || "Failed to login with PIN";
          set({
            error: typeof errMsg === "string" ? errMsg : JSON.stringify(errMsg)
          });
          return false;
        }
      }
    }));
  }
});

// src/utils/api.ts
var import_async_storage2, import_axios, getBaseUrl, API_BASE_URL, api;
var init_api = __esm({
  "src/utils/api.ts"() {
    "use strict";
    import_async_storage2 = __toESM(require("@react-native-async-storage/async-storage"));
    import_axios = __toESM(require("axios"));
    getBaseUrl = () => {
      return "https://buried-intensive-weblog-down.trycloudflare.com/v1";
    };
    API_BASE_URL = getBaseUrl();
    api = import_axios.default.create({
      baseURL: API_BASE_URL,
      timeout: 3e4,
      headers: {
        "Content-Type": "application/json",
        "bypass-tunnel-reminder": "true"
      }
    });
    api.interceptors.request.use(
      async (config) => {
        try {
          config.headers["bypass-tunnel-reminder"] = "true";
          config.baseURL = API_BASE_URL;
          console.log(
            `[API Request] ${config.method?.toUpperCase()} to ${config.baseURL}${config.url}`
          );
          const token = await import_async_storage2.default.getItem("auth_token");
          if (token && config.headers) {
            config.headers.Authorization = `Bearer ${token}`;
          }
          if (config.headers) {
            config.headers["bypass-tunnel-reminder"] = "true";
          }
        } catch (e) {
          console.error("Error fetching custom API URL or token", e);
        }
        return config;
      },
      (error) => {
        return Promise.reject(error);
      }
    );
    api.interceptors.response.use(
      (response) => response,
      async (error) => {
        if (error.response && error.response.status === 401) {
          const requestUrl = error.config?.url || "";
          const isAuthRoute = requestUrl.includes("/auth/login-with-pin") || requestUrl.includes("/auth/verify-otp") || requestUrl.includes("/auth/login") || requestUrl.includes("/auth/set-pin");
          if (!isAuthRoute) {
            console.warn(
              "[API Interceptor] 401 Unauthorized received. Logging out..."
            );
            try {
              await import_async_storage2.default.multiRemove([
                "auth_token",
                "user_identifier",
                "last_login_time"
              ]);
              const { useAuthStore: useAuthStore2 } = (init_auth(), __toCommonJS(auth_exports));
              useAuthStore2.getState().logout();
            } catch (err) {
              console.error("Failed to trigger automatic logout on 401", err);
            }
          }
        }
        return Promise.reject(error);
      }
    );
  }
});

// node_modules/react-native-get-sms-android/index.js
var require_react_native_get_sms_android = __commonJS({
  "node_modules/react-native-get-sms-android/index.js"(exports2, module2) {
    var import_react_native3 = require("react-native");
    module2.exports = import_react_native3.NativeModules.Sms;
  }
});

// node_modules/react-native-sms-retriever/index.js
var react_native_sms_retriever_exports = {};
__export(react_native_sms_retriever_exports, {
  default: () => react_native_sms_retriever_default
});
var import_react_native, RNSmsRetrieverModule, EVEN_LISTENER, SmsRetrieverModule, react_native_sms_retriever_default;
var init_react_native_sms_retriever = __esm({
  "node_modules/react-native-sms-retriever/index.js"() {
    import_react_native = require("react-native");
    ({ RNSmsRetrieverModule } = import_react_native.NativeModules);
    EVEN_LISTENER = "me.furtado.smsretriever:SmsEvent";
    SmsRetrieverModule = import_react_native.Platform.OS === "ios" ? null : {
      requestPhoneNumber: RNSmsRetrieverModule.requestPhoneNumber,
      startSmsRetriever: RNSmsRetrieverModule.startSmsRetriever,
      addSmsListener: (callback) => import_react_native.DeviceEventEmitter.addListener(EVEN_LISTENER, callback),
      removeSmsListener: () => import_react_native.DeviceEventEmitter.removeAllListeners(EVEN_LISTENER)
    };
    react_native_sms_retriever_default = SmsRetrieverModule;
  }
});

// src/utils/bank-sms-parser.ts
var bank_sms_parser_exports = {};
__export(bank_sms_parser_exports, {
  clearSmsProcessedCache: () => clearSmsProcessedCache,
  isListening: () => isListening,
  parseBankMessage: () => parseBankMessage,
  processAndUploadBankMessage: () => processAndUploadBankMessage,
  resetSmsListenerFlag: () => resetSmsListenerFlag,
  startAutomaticSmsListener: () => startAutomaticSmsListener,
  stopAutomaticSmsListener: () => stopAutomaticSmsListener,
  syncSmsInbox: () => syncSmsInbox
});
module.exports = __toCommonJS(bank_sms_parser_exports);
var import_async_storage3 = __toESM(require("@react-native-async-storage/async-storage"));
var import_react_native2 = require("react-native");
init_api();
var { SmsStorageModule } = import_react_native2.NativeModules;
function detectType(lower) {
  if (lower.includes("mandate") && (lower.includes("debited") || lower.includes("executed"))) {
    return "expense";
  }
  const hasUserDebited = lower.includes("is debited") || lower.includes("has been debited") || lower.includes("was debited") || lower.includes("account has been debited") || lower.includes("debited from") || lower.includes("debited with") || lower.includes("debited for");
  if (hasUserDebited) {
    return "expense";
  }
  const hasUserCredited = lower.includes("is credited") || lower.includes("has been credited") || lower.includes("was credited") || lower.includes("account has been credited") || lower.includes("credited to your") || lower.includes("credited to a/c") || lower.includes("credited by") || lower.includes("credited with") || lower.includes("received in");
  if (hasUserCredited) {
    return "income";
  }
  if (lower.includes("debited") || lower.includes("sent") || lower.includes("paid") || lower.includes("spent") || lower.includes("withdrawn") || lower.includes("purchase") || lower.includes("deducted") || lower.includes("transfer to")) {
    return "expense";
  }
  if (lower.includes("credited") || lower.includes("received") || lower.includes("deposited")) {
    return "income";
  }
  return "expense";
}
function extractTransactionDate(message, smsTimestamp) {
  const dmyMatch = message.match(/\b(\d{1,2})[\-\/](\d{1,2})[\-\/](\d{2,4})\b/);
  if (dmyMatch) {
    const day = parseInt(dmyMatch[1], 10);
    const month = parseInt(dmyMatch[2], 10) - 1;
    let year = parseInt(dmyMatch[3], 10);
    if (year < 100) year += 2e3;
    if (month >= 0 && month <= 11 && day >= 1 && day <= 31 && year >= 2020 && year <= 2035) {
      const d = new Date(year, month, day, 12, 0, 0);
      if (!isNaN(d.getTime())) return d;
    }
  }
  const MONTHS = ["jan", "feb", "mar", "apr", "may", "jun", "jul", "aug", "sep", "oct", "nov", "dec"];
  const monthNameMatch = message.match(
    /\b(\d{1,2})[\s\-\.](jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec)[a-z]*[\s\-\.\,]*(\d{2,4})?\b/i
  );
  if (monthNameMatch) {
    const day = parseInt(monthNameMatch[1], 10);
    const month = MONTHS.indexOf(monthNameMatch[2].substring(0, 3).toLowerCase());
    let year = monthNameMatch[3] ? parseInt(monthNameMatch[3], 10) : (/* @__PURE__ */ new Date()).getFullYear();
    if (year < 100) year += 2e3;
    if (month >= 0 && day >= 1 && day <= 31 && year >= 2020 && year <= 2035) {
      const d = new Date(year, month, day, 12, 0, 0);
      if (!isNaN(d.getTime())) return d;
    }
  }
  const isoMatch = message.match(/\b(\d{4})-(\d{2})-(\d{2})\b/);
  if (isoMatch) {
    const year = parseInt(isoMatch[1], 10);
    const month = parseInt(isoMatch[2], 10) - 1;
    const day = parseInt(isoMatch[3], 10);
    if (year >= 2020 && month >= 0 && month <= 11 && day >= 1 && day <= 31) {
      const d = new Date(year, month, day, 12, 0, 0);
      if (!isNaN(d.getTime())) return d;
    }
  }
  if (smsTimestamp && smsTimestamp > 0) return new Date(smsTimestamp);
  return /* @__PURE__ */ new Date();
}
function buildResult(message, lower, amountPaisa, smsTimestamp) {
  const type = detectType(lower);
  let merchantName = "Bank Transaction";
  const vpaMatch = message.match(/(?:linked to|to|by|vpa|at|info-|towards)\s+([A-Za-z0-9._%-]+@[A-Za-z0-9._%-]+)/i);
  if (vpaMatch && vpaMatch[1]) {
    merchantName = vpaMatch[1].trim();
  } else if (lower.includes("towards") || lower.includes("paid to")) {
    const towardsMatch = message.match(/(?:towards|paid to)\s+([A-Za-z0-9\s&]{2,30}?)(?:\s+(?:for|from|on|via|under)\b|\s*,|\s*\.|\s*$)/i);
    if (towardsMatch && towardsMatch[1]) {
      const candidate = towardsMatch[1].trim();
      if (!["the", "your", "account", "a/c", "upi"].includes(candidate.toLowerCase())) {
        merchantName = candidate;
      }
    }
  }
  if (merchantName === "Bank Transaction") {
    if (lower.includes("google pay") || lower.includes("gpay")) {
      merchantName = "Google Pay Transfer";
    } else if (lower.includes("phonepe")) {
      merchantName = "PhonePe Transfer";
    } else if (lower.includes("paytm")) {
      merchantName = "Paytm Transfer";
    } else {
      const merchantMatch = message.match(/(?:to|at|towards)\s+([A-Za-z][A-Za-z0-9 ]{2,24})(?:\s|$|[.,])/i);
      if (merchantMatch && merchantMatch[1]) {
        const candidate = merchantMatch[1].trim();
        const skip = ["ac", "account", "your", "rs", "inr", "ref", "on", "using", "via", "the", "vpa", "upi"];
        if (!skip.includes(candidate.toLowerCase())) merchantName = candidate;
      }
    }
  }
  merchantName = merchantName.replace(/\s+(for|from|on|via|to|the)\b.*$/i, "").trim();
  const last4Match = message.match(/(?:a\/c|account|acct|\*\*|x+)\s*(\d{4})\b/i);
  const accountLast4 = last4Match ? last4Match[1] : void 0;
  const bankMatch = message.match(/(?:-|\b)(TMB|IOB|HDFC|ICICI|SBI|AXIS|KOTAK|CANARA|PNB|BOB|YESB|IDFC|INDUSIND)\b/i);
  const bankName = bankMatch ? bankMatch[1].toUpperCase() : void 0;
  const upiRefMatch = message.match(
    /(?:upi\s*ref(?:erence)?\s*(?:no\.?|num(?:ber)?)?|ref(?:erence)?\s*no\.?|rrn\s*[:\-]?\s*|txn\s*(?:id|no\.?)|transaction\s*(?:id|no\.?))\s*[:\-]?\s*([A-Za-z0-9]{8,})/i
  );
  const upiRef = upiRefMatch ? upiRefMatch[1] : void 0;
  const transactionDate = extractTransactionDate(message, smsTimestamp);
  return { amountPaisa, type, merchantName, bankName, accountLast4, upiRef, transactionDate, rawMessage: message };
}
function parseBankMessage(message, smsTimestamp) {
  if (!message) return null;
  const lower = message.toLowerCase();
  if (lower.includes("mandate")) {
    if (lower.includes("created") || lower.includes("register") || lower.includes("set for") || lower.includes("will be debited") || lower.includes("frequency") || lower.includes("aspresented") || !lower.includes("debited") && !lower.includes("credited")) {
      return null;
    }
  }
  const hasDebit = lower.includes("debited") || lower.includes("debit") || lower.includes("dr.") || lower.includes("is debited") || lower.includes("has been debited");
  const hasCredit = lower.includes("credited") || lower.includes("credit") || lower.includes("cr.") || lower.includes("is credited") || lower.includes("has been credited") || lower.includes("deposited");
  if (!hasDebit && !hasCredit) {
    return null;
  }
  const isIgnored = lower.includes("mandate is successfully created") || lower.includes("mandate created") || lower.includes("mandate registered") || lower.includes("mandate registration") || lower.includes("upcoming mandate set for") || lower.includes("mandate set for") || lower.includes("mandate request") || lower.includes("will be debited") || // Future reminder, not executed yet
  lower.includes("cooling period limit") || lower.includes("limit of rs") || lower.includes("daily limit") || lower.includes("otp") || lower.includes("verification code") || lower.includes("pin is used for authorization") || lower.includes("maintenance activity") || lower.includes("technical upgrade") || lower.includes("electoral roll") || lower.includes("ecinet") || lower.includes("exclusive offer") || lower.includes("recharge now") || lower.includes("initiated the request of adding") || lower.includes("request for adding");
  if (isIgnored) return null;
  const isValidAmount = (v) => !isNaN(v) && v > 0 && v < 1e8;
  const actionMatch = message.match(
    /(?:debited|credited|paid|sent|received|spent|withdrawn|deducted)(?:\s+(?:by|for|with|of|to))?\s*(?:rs\.?\s*|inr\s*|\u20b9\s*)?([\d,]+(?:\.\d{1,2})?)(?!\d)/i
  );
  if (actionMatch) {
    const val = parseFloat(actionMatch[1].replace(/,/g, ""));
    if (isValidAmount(val)) return buildResult(message, lower, Math.round(val * 100), smsTimestamp);
  }
  const rupeeSignMatch = message.match(/₹\s*([\d,]+(?:\.\d{1,2})?)/);
  if (rupeeSignMatch) {
    const val = parseFloat(rupeeSignMatch[1].replace(/,/g, ""));
    if (isValidAmount(val)) return buildResult(message, lower, Math.round(val * 100), smsTimestamp);
  }
  const rsMatch = message.match(/(?<!(?:bal|balance|avbl|available)\s*(?:is\s*)?)(?:rs\.?\s*|inr\s*)([\d,]+(?:\.\d{1,2})?)(?!\d)/i);
  if (rsMatch) {
    const val = parseFloat(rsMatch[1].replace(/,/g, ""));
    if (isValidAmount(val)) return buildResult(message, lower, Math.round(val * 100), smsTimestamp);
  }
  const trailingMatch = message.match(/([\d,]+(?:\.\d{1,2})?)\s*(?:rs\.?|inr|\/-)(?!\d)/i);
  if (trailingMatch) {
    const val = parseFloat(trailingMatch[1].replace(/,/g, ""));
    if (isValidAmount(val)) return buildResult(message, lower, Math.round(val * 100), smsTimestamp);
  }
  console.log("[Bank SMS Parser] Could not extract amount from:", message.substring(0, 80));
  return null;
}
async function clearSmsProcessedCache() {
  const AsyncStorage4 = require("@react-native-async-storage/async-storage").default;
  await AsyncStorage4.removeItem("pfm_processed_sms_ids");
  console.log("[Bank SMS] Dedup cache cleared.");
}
async function uploadParsedMessage(messageText, ctx, smsTimestamp) {
  let parsed = null;
  try {
    parsed = parseBankMessage(messageText, smsTimestamp);
    if (!parsed) return false;
    const p = parsed;
    const { accounts, categories, headers } = ctx;
    if (accounts.length === 0) {
      console.warn("[Bank SMS] No account available \u2014 cannot create transaction.");
      return false;
    }
    const targetAccount = accounts.find(
      (a) => p.accountLast4 && a.last4 === p.accountLast4 || p.bankName && a.bank_name && a.bank_name.toUpperCase().includes(p.bankName)
    ) || accounts[0];
    let targetCategory = null;
    if (p.type === "income") {
      targetCategory = categories.find(
        (c) => c.name.toLowerCase().includes("salary") || c.name.toLowerCase().includes("income")
      );
    } else {
      targetCategory = categories.find(
        (c) => c.name.toLowerCase().includes("transfer") || c.name.toLowerCase().includes("upi") || c.name.toLowerCase().includes("shopping")
      );
    }
    if (!targetCategory && categories.length > 0) targetCategory = categories[0];
    if (!targetCategory) {
      console.warn("[Bank SMS] No category available \u2014 please add a category first.");
      return false;
    }
    const note = `Auto-parsed: "${messageText.substring(0, 80)}${messageText.length > 80 ? "..." : ""}"`;
    const txDate = p.transactionDate ?? /* @__PURE__ */ new Date();
    const txPayload = {
      account_id: targetAccount.id,
      category_id: targetCategory.id,
      amount: p.amountPaisa,
      type: p.type,
      merchant_name: p.merchantName,
      transaction_date: txDate.toISOString(),
      source: "upi_sms",
      note
    };
    if (p.upiRef) txPayload.upi_ref = p.upiRef;
    console.log("[Bank SMS] Posting:", p.merchantName, "\u20B9" + p.amountPaisa / 100, p.type);
    const txRes = await api.post("/transactions", txPayload, { headers });
    console.log("[Bank SMS] \u2705 Uploaded:", p.merchantName, "\u20B9" + p.amountPaisa / 100, "status:", txRes.status);
    return true;
  } catch (err) {
    const status = err?.response?.status;
    const data = err?.response?.data;
    if (status === 409) {
      console.log("[Bank SMS] Already exists (duplicate upi_ref), skipping:", parsed?.merchantName);
      return true;
    }
    console.error("[Bank SMS] Upload error:", status, JSON.stringify(data) || err?.message);
    return false;
  }
}
async function processAndUploadBankMessage(messageText, token, smsTimestamp) {
  try {
    const headers = token ? { Authorization: `Bearer ${token}` } : {};
    let accounts = [];
    let categories = [];
    try {
      const [accRes, catRes] = await Promise.all([
        api.get("/accounts", { headers }),
        api.get("/categories", { headers })
      ]);
      accounts = Array.isArray(accRes.data?.data) ? accRes.data.data : Array.isArray(accRes.data) ? accRes.data : [];
      categories = Array.isArray(catRes.data?.data) ? catRes.data.data : Array.isArray(catRes.data) ? catRes.data : [];
    } catch (e) {
      console.error("[Bank SMS] Failed to fetch context:", e?.response?.status, e?.message);
      return false;
    }
    return uploadParsedMessage(messageText, { accounts, categories, headers }, smsTimestamp);
  } catch (err) {
    console.error("[Bank SMS] processAndUploadBankMessage error:", err?.message);
    return false;
  }
}
async function readNativeInbox(ctx, processedIds = []) {
  if (!SmsStorageModule?.readInbox) {
    console.log("[Bank SMS] SmsStorageModule.readInbox not available (needs EAS APK build).");
    return { found: 0, uploaded: 0, newProcessedIds: processedIds };
  }
  try {
    const minDate = Date.now() - 30 * 24 * 60 * 60 * 1e3;
    const jsonStr = await SmsStorageModule.readInbox(minDate, 300);
    const messages = JSON.parse(jsonStr);
    console.log(`[Bank SMS] Native inbox read: ${messages.length} messages returned.`);
    let found = 0;
    let uploaded = 0;
    const newProcessedIds = [...processedIds];
    for (const msg of messages) {
      const body = msg.body || "";
      if (!body) continue;
      const parsed = parseBankMessage(body, msg.date);
      if (!parsed) continue;
      found++;
      const dateKey = parsed.transactionDate ? parsed.transactionDate.toISOString().substring(0, 10) : String(msg.date || msg.id);
      const dedupKey = `${parsed.amountPaisa}_${dateKey}_${parsed.type}`;
      const refKey = parsed.upiRef ? `ref_${parsed.upiRef}` : null;
      if (newProcessedIds.includes(dedupKey) || refKey && newProcessedIds.includes(refKey)) {
        console.log("[Bank SMS] Skipping duplicate:", dedupKey);
        continue;
      }
      console.log("[Bank SMS] Found new bank SMS:", body.substring(0, 60));
      const ok = await uploadParsedMessage(body, ctx, msg.date);
      if (ok) {
        uploaded++;
        newProcessedIds.push(dedupKey);
        if (refKey) newProcessedIds.push(refKey);
      }
      await new Promise((r) => setTimeout(r, 200));
    }
    console.log(`[Bank SMS] ContentResolver scan: ${found} bank SMS found, ${uploaded} uploaded.`);
    return { found, uploaded, newProcessedIds };
  } catch (err) {
    console.error("[Bank SMS] Error reading native inbox:", err);
    return { found: 0, uploaded: 0, newProcessedIds: processedIds };
  }
}
async function processPendingNativeSms(ctx, processedIds = []) {
  if (!SmsStorageModule?.getPendingSms) return { uploaded: 0, newProcessedIds: processedIds };
  try {
    const jsonStr = await SmsStorageModule.getPendingSms();
    const messages = JSON.parse(jsonStr);
    if (!messages || messages.length === 0) return { uploaded: 0, newProcessedIds: processedIds };
    console.log(`[Bank SMS] Processing ${messages.length} pending native SMS...`);
    let uploaded = 0;
    const newProcessedIds = [...processedIds];
    for (const msg of messages) {
      if (!msg.body) continue;
      const parsed = parseBankMessage(msg.body, msg.timestamp);
      if (!parsed) continue;
      const dateKey = parsed.transactionDate ? parsed.transactionDate.toISOString().substring(0, 10) : String(msg.timestamp);
      const dedupKey = `${parsed.amountPaisa}_${dateKey}_${parsed.type}`;
      if (newProcessedIds.includes(dedupKey)) {
        console.log("[Bank SMS] Skipping duplicate pending SMS:", dedupKey);
        continue;
      }
      const ok = await uploadParsedMessage(msg.body, ctx, msg.timestamp);
      if (ok) {
        uploaded++;
        newProcessedIds.push(dedupKey);
      }
      await new Promise((r) => setTimeout(r, 200));
    }
    await SmsStorageModule.clearPendingSms();
    if (uploaded > 0) console.log(`[Bank SMS] Uploaded ${uploaded} transactions from native queue.`);
    return { uploaded, newProcessedIds };
  } catch (err) {
    console.error("[Bank SMS] Error draining native SMS queue:", err);
    return { uploaded: 0, newProcessedIds: processedIds };
  }
}
var PROCESSED_MSG_IDS_KEY = "pfm_processed_sms_ids";
var isScanRunning = false;
async function syncSmsInbox(token) {
  if (import_react_native2.Platform.OS !== "android") return { found: 0, uploaded: 0 };
  if (isScanRunning) return { found: 0, uploaded: 0 };
  isScanRunning = true;
  const effectiveToken = token || _currentToken;
  const headers = effectiveToken ? { Authorization: `Bearer ${effectiveToken}` } : {};
  try {
    let accounts = [];
    let categories = [];
    const fetchWithRetry = async (url) => {
      try {
        return await api.get(url, { headers });
      } catch (e) {
        if (e?.response?.status === 429) {
          console.log(`[Bank SMS] 429 on ${url}, retrying in 5s...`);
          await new Promise((r) => setTimeout(r, 5e3));
          return await api.get(url, { headers });
        }
        throw e;
      }
    };
    try {
      const [accRes, catRes] = await Promise.all([
        fetchWithRetry("/accounts"),
        fetchWithRetry("/categories")
      ]);
      accounts = Array.isArray(accRes.data?.data) ? accRes.data.data : Array.isArray(accRes.data) ? accRes.data : [];
      categories = Array.isArray(catRes.data?.data) ? catRes.data.data : Array.isArray(catRes.data) ? catRes.data : [];
      console.log(`[Bank SMS] Session context: ${accounts.length} accounts, ${categories.length} categories`);
    } catch (fetchErr) {
      console.error(
        "[Bank SMS] Could not fetch accounts/categories:",
        fetchErr?.response?.status,
        fetchErr?.message
      );
      isScanRunning = false;
      return { found: 0, uploaded: 0 };
    }
    if (accounts.length === 0) {
      try {
        const createRes = await api.post("/accounts", {
          account_name: "Primary Bank Account",
          account_type: "savings",
          balance: 0
        }, { headers });
        const created = createRes.data?.data || createRes.data;
        if (created?.id) {
          accounts = [created];
          console.log("[Bank SMS] Created fallback account:", created.id);
        }
      } catch (e) {
        console.error("[Bank SMS] Could not create fallback account:", e?.response?.status, e?.message);
      }
    }
    if (accounts.length === 0) {
      console.warn("[Bank SMS] No account available \u2014 aborting sync.");
      isScanRunning = false;
      return { found: 0, uploaded: 0 };
    }
    const ctx = { accounts, categories, headers };
    let existingTxs = [];
    try {
      const txRes = await fetchWithRetry("/transactions?limit=500");
      const txData = txRes.data?.data || txRes.data;
      existingTxs = txData?.items || (Array.isArray(txData) ? txData : []);
    } catch (e) {
      console.warn("[Bank SMS] Could not fetch existing transactions for dedup:", e?.message);
    }
    const processedIds = [];
    for (const tx of existingTxs) {
      if (tx.upi_ref) {
        processedIds.push(`ref_${tx.upi_ref}`);
      }
      if (tx.transaction_date && tx.amount !== void 0) {
        const paisa = Math.round(Number(tx.amount) * 100);
        const dateKey = String(tx.transaction_date).substring(0, 10);
        processedIds.push(`${paisa}_${dateKey}_${tx.type}`);
      }
    }
    console.log(`[Bank SMS] Active DB dedup set built: ${processedIds.length} keys from ${existingTxs.length} existing transactions.`);
    const nativeResult = await readNativeInbox(ctx, processedIds);
    let totalFound = nativeResult.found;
    let totalUploaded = nativeResult.uploaded;
    let mergedProcessedIds = nativeResult.newProcessedIds;
    const pendingResult = await processPendingNativeSms(ctx, mergedProcessedIds);
    totalUploaded += pendingResult.uploaded;
    mergedProcessedIds = pendingResult.newProcessedIds;
    if (totalFound === 0) {
      try {
        let SmsAndroid = null;
        try {
          const mod = require_react_native_get_sms_android();
          if (mod && (mod.default?.list || mod.list)) {
            SmsAndroid = mod.default || mod;
          }
        } catch (_) {
        }
        if (SmsAndroid && typeof SmsAndroid.list === "function") {
          const minDate = Date.now() - 30 * 24 * 60 * 60 * 1e3;
          await new Promise((resolve2) => {
            SmsAndroid.list(
              JSON.stringify({ box: "inbox", minDate, maxCount: 200 }),
              (fail) => {
                console.warn("[Bank SMS] Fallback inbox read failed:", fail);
                resolve2();
              },
              async (count, smsList) => {
                try {
                  const messages = JSON.parse(smsList);
                  console.log(`[Bank SMS] Fallback scan: ${count} messages`);
                  for (const msg of messages) {
                    const body = msg.body || "";
                    if (!body) continue;
                    const parsed = parseBankMessage(body, msg.date);
                    if (!parsed) continue;
                    const dateKey = parsed.transactionDate ? parsed.transactionDate.toISOString().substring(0, 10) : String(msg.date || msg._id);
                    const dedupKey = `${parsed.amountPaisa}_${dateKey}_${parsed.type}`;
                    if (mergedProcessedIds.includes(dedupKey)) continue;
                    totalFound++;
                    const ok = await uploadParsedMessage(body, ctx, msg.date);
                    if (ok) {
                      totalUploaded++;
                      mergedProcessedIds.push(dedupKey);
                    }
                    await new Promise((r) => setTimeout(r, 200));
                  }
                } catch (_) {
                }
                resolve2();
              }
            );
          });
        }
      } catch (_) {
      }
    }
    const trimmed = mergedProcessedIds.length > 500 ? mergedProcessedIds.slice(-500) : mergedProcessedIds;
    await import_async_storage3.default.setItem(PROCESSED_MSG_IDS_KEY, JSON.stringify(trimmed));
    console.log(`[Bank SMS] syncSmsInbox done: found=${totalFound} uploaded=${totalUploaded}`);
    isScanRunning = false;
    return { found: totalFound, uploaded: totalUploaded };
  } catch (err) {
    console.error("[Bank SMS] syncSmsInbox error:", err);
    isScanRunning = false;
    return { found: 0, uploaded: 0 };
  }
}
async function registerSmsUserConsent(token) {
  try {
    const mod = (init_react_native_sms_retriever(), __toCommonJS(react_native_sms_retriever_exports));
    const SmsRetriever = mod?.default || mod;
    if (!SmsRetriever) return;
    SmsRetriever.removeSmsListener?.();
    if (SmsRetriever.startSmsUserConsent) {
      await SmsRetriever.startSmsUserConsent(null);
    } else if (SmsRetriever.startSmsRetriever) {
      await SmsRetriever.startSmsRetriever();
    }
    SmsRetriever.addSmsListener((event) => {
      if (event?.message) {
        console.log("[Bank SMS] User Consent SMS captured:", event.message.substring(0, 60));
        processAndUploadBankMessage(event.message, token || _currentToken);
      }
    });
  } catch (_) {
  }
}
var _currentToken;
var inboxPollInterval = null;
var appStateSubscription = null;
var isListening = false;
function resetSmsListenerFlag() {
  isListening = false;
}
var _lastSyncTime = 0;
var SYNC_COOLDOWN_MS = 5 * 60 * 1e3;
async function startAutomaticSmsListener(token) {
  if (import_react_native2.Platform.OS !== "android") return;
  _currentToken = token;
  registerSmsUserConsent(token);
  if (appStateSubscription) {
    appStateSubscription.remove();
    appStateSubscription = null;
  }
  appStateSubscription = import_react_native2.AppState.addEventListener("change", (nextState) => {
    if (nextState === "active") {
      const now = Date.now();
      if (now - _lastSyncTime > SYNC_COOLDOWN_MS) {
        setTimeout(() => {
          _lastSyncTime = Date.now();
          syncSmsInbox(_currentToken);
        }, 3e3);
      }
      registerSmsUserConsent(_currentToken);
    }
  });
  if (inboxPollInterval) {
    clearInterval(inboxPollInterval);
    inboxPollInterval = null;
  }
  inboxPollInterval = setInterval(() => {
    const now = Date.now();
    if (now - _lastSyncTime > SYNC_COOLDOWN_MS) {
      _lastSyncTime = Date.now();
      syncSmsInbox(_currentToken);
    }
  }, 10 * 60 * 1e3);
  setTimeout(() => {
    _lastSyncTime = Date.now();
    syncSmsInbox(_currentToken);
  }, 8e3);
  isListening = true;
  console.log("[Bank SMS] Listener active: NativeReceiver + UserConsent + AppState + 10min interval. Initial sync in 8s.");
}
function stopAutomaticSmsListener() {
  if (inboxPollInterval) {
    clearInterval(inboxPollInterval);
    inboxPollInterval = null;
  }
  if (appStateSubscription) {
    appStateSubscription.remove();
    appStateSubscription = null;
  }
  try {
    const mod = (init_react_native_sms_retriever(), __toCommonJS(react_native_sms_retriever_exports));
    (mod?.default || mod)?.removeSmsListener?.();
  } catch (_) {
  }
  isListening = false;
  _currentToken = void 0;
  console.log("[Bank SMS] Listener stopped.");
}
// Annotate the CommonJS export names for ESM import in node:
0 && (module.exports = {
  clearSmsProcessedCache,
  isListening,
  parseBankMessage,
  processAndUploadBankMessage,
  resetSmsListenerFlag,
  startAutomaticSmsListener,
  stopAutomaticSmsListener,
  syncSmsInbox
});
/*! Bundled license information:

react/cjs/react.production.js:
  (**
   * @license React
   * react.production.js
   *
   * Copyright (c) Meta Platforms, Inc. and affiliates.
   *
   * This source code is licensed under the MIT license found in the
   * LICENSE file in the root directory of this source tree.
   *)

react/cjs/react.development.js:
  (**
   * @license React
   * react.development.js
   *
   * Copyright (c) Meta Platforms, Inc. and affiliates.
   *
   * This source code is licensed under the MIT license found in the
   * LICENSE file in the root directory of this source tree.
   *)
*/

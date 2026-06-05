"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.FXViewManager = void 0;
const FXViewController_1 = require("./FXViewController");
const PriorityQueue_1 = require("./queue/PriorityQueue");
const FXLogger_1 = __importDefault(require("./logger/FXLogger"));
class FXViewManager {
    constructor() {
        // 存储视图控制器
        this.viewControllerMap = new Map();
        this.fxViewIdQueue = new PriorityQueue_1.PriorityQueue(PriorityQueue_1.HeapType.MAX_HEAP, PriorityQueue_1.PriorityOrder.LIFO);
        this.viewLifecycleCallbacks = [];
        // 发布/订阅：FXView 自行订阅，Manager 只通知"数据变了"
        this.listeners = new Map();
        //#endregion
    }
    static getInstance() {
        if (!FXViewManager.instance) {
            FXViewManager.instance = new FXViewManager();
        }
        return FXViewManager.instance;
    }
    //#region ========== 订阅/通知 ==========
    /**
     * 订阅指定 view 的数据变更
     * @param fxViewId 视图 ID
     * @param callback 变更回调
     * @returns 取消订阅函数
     */
    subscribe(fxViewId, callback) {
        if (!this.listeners.has(fxViewId)) {
            this.listeners.set(fxViewId, new Set());
        }
        this.listeners.get(fxViewId).add(callback);
        return () => {
            var _a;
            (_a = this.listeners.get(fxViewId)) === null || _a === void 0 ? void 0 : _a.delete(callback);
        };
    }
    /**
     * 通知指定 view 的所有订阅者数据已变更
     * @param fxViewId 视图 ID
     */
    notify(fxViewId) {
        var _a;
        (_a = this.listeners.get(fxViewId)) === null || _a === void 0 ? void 0 : _a.forEach((cb) => cb());
    }
    /**
     * 创建绑定到指定 viewId 的通知函数，供 ViewController 使用
     * @param fxViewId 视图 ID
     */
    createNotifyFn(fxViewId) {
        return () => this.notify(fxViewId);
    }
    /**
     * 清理指定 viewId 的所有订阅者
     * @param fxViewId 视图 ID
     */
    clearListeners(fxViewId) {
        this.listeners.delete(fxViewId);
    }
    //#endregion
    //#region ========== 主要 API 方法 ==========
    /**
     * 创建并显示组件
     * @param component 组件内容
     * @param fxViewId 视图 ID（可选，使用最近的视图）
     * @param categoryId 分类 ID（可选，默认 "default"）
     * @param componentId 组件 ID（可选，自动生成）
     * @returns 组件控制器
     */
    add(component, fxViewId, categoryId, componentId) {
        FXLogger_1.default.log("FXViewManager", "add", {
            fxViewId,
            categoryId,
            componentId,
        });
        const viewController = this.getViewControllerOrCreate(fxViewId);
        return viewController.add(component, categoryId, componentId);
    }
    /**
     * 创建但不显示组件
     * @param component 组件内容
     * @param fxViewId 视图 ID（可选，使用最近的视图）
     * @param categoryId 分类 ID（可选，默认 "default"）
     * @param componentId 组件 ID（可选，自动生成）
     * @returns 组件控制器
     */
    build(component, fxViewId, categoryId, componentId) {
        FXLogger_1.default.log("FXViewManager", "build", {
            fxViewId,
            categoryId,
            componentId,
        });
        const viewController = this.getViewControllerOrCreate(fxViewId);
        return viewController.build(component, categoryId, componentId);
    }
    /**
     * 显示已存在的组件
     * @param componentId 组件 ID
     * @param fxViewId 视图 ID（可选，使用最近的视图）
     * @param categoryId 分类 ID（可选，默认 "default"）
     */
    show(componentId, fxViewId, categoryId) {
        FXLogger_1.default.log("FXViewManager", "show", {
            fxViewId,
            categoryId,
            componentId,
        });
        const viewController = this.getViewController(fxViewId);
        if (!viewController) {
            FXLogger_1.default.warn("FXViewManager", `FXView ${fxViewId || "latest"} not found`);
            return;
        }
        viewController.show(componentId, categoryId);
    }
    /**
     * 隐藏但不删除组件
     * @param componentId 组件 ID
     * @param fxViewId 视图 ID（可选，使用最近的视图）
     * @param categoryId 分类 ID（可选，默认 "default"）
     */
    hide(componentId, fxViewId, categoryId) {
        FXLogger_1.default.log("FXViewManager", "hide", {
            fxViewId,
            categoryId,
            componentId,
        });
        const viewController = this.getViewController(fxViewId);
        if (!viewController) {
            FXLogger_1.default.warn("FXViewManager", `FXView ${fxViewId || "latest"} not found`);
            return;
        }
        viewController.hide(componentId, categoryId);
    }
    /**
     * 更新组件内容
     * @param componentId 组件 ID
     * @param component 新的组件内容
     * @param fxViewId 视图 ID（可选，使用最近的视图）
     * @param categoryId 分类 ID（可选，默认 "default"）
     */
    update(componentId, component, fxViewId, categoryId) {
        FXLogger_1.default.log("FXViewManager", "update", {
            fxViewId,
            categoryId,
            componentId,
        });
        const viewController = this.getViewController(fxViewId);
        if (!viewController) {
            FXLogger_1.default.warn("FXViewManager", `FXView ${fxViewId || "latest"} not found`);
            return;
        }
        viewController.update(componentId, component, categoryId);
    }
    /**
     * 彻底删除组件
     * @param componentId 组件 ID
     * @param fxViewId 视图 ID（可选，使用最近的视图）
     * @param categoryId 分类 ID（可选，默认 "default"）
     */
    remove(componentId, fxViewId, categoryId) {
        FXLogger_1.default.log("FXViewManager", "remove", {
            fxViewId,
            categoryId,
            componentId,
        });
        const viewController = this.getViewController(fxViewId);
        if (!viewController) {
            FXLogger_1.default.warn("FXViewManager", `FXView ${fxViewId || "latest"} not found`);
            return;
        }
        viewController.remove(componentId, categoryId);
    }
    /**
     * 移除最后一个组件（向后兼容）
     * @param fxViewId 视图 ID（可选，使用最近的视图）
     * @param categoryId 分类 ID（可选，默认 "default"）
     */
    removeLast(fxViewId, categoryId) {
        FXLogger_1.default.log("FXViewManager", "removeLast", {
            fxViewId,
            categoryId,
        });
        const viewController = this.getViewController(fxViewId);
        if (!viewController) {
            FXLogger_1.default.warn("FXViewManager", `FXView ${fxViewId || "latest"} not found`);
            return;
        }
        viewController.removeLast(categoryId);
    }
    /**
     * 清空指定视图的所有组件
     * @param fxViewId 视图 ID（可选，清空所有视图）
     */
    clearAll(fxViewId) {
        FXLogger_1.default.log("FXViewManager", "clearAll", { fxViewId });
        if (fxViewId) {
            // 清空指定视图
            const viewController = this.getViewController(fxViewId);
            if (viewController) {
                viewController.clearAll();
            }
        }
        else {
            // 清空所有视图
            this.viewControllerMap.forEach((controller) => {
                controller.clearAll();
            });
        }
    }
    /**
     * 清空指定分类的所有组件
     * @param categoryId 分类 ID
     * @param fxViewId 视图 ID（可选，使用最近的视图）
     */
    clearCategory(categoryId, fxViewId) {
        FXLogger_1.default.log("FXViewManager", "clearCategory", { fxViewId, categoryId });
        const viewController = this.getViewController(fxViewId);
        if (!viewController) {
            FXLogger_1.default.warn("FXViewManager", `FXView ${fxViewId || "latest"} not found`);
            return;
        }
        viewController.clearCategory(categoryId);
    }
    //#endregion
    //#region ========== 视图管理方法 ==========
    /**
     * 注册视图（FXView 挂载时调用）
     * @param fxViewId 视图 ID
     * @returns 视图控制器
     */
    registerView(fxViewId) {
        FXLogger_1.default.log("FXViewManager", "registerView", fxViewId);
        let viewController = this.viewControllerMap.get(fxViewId);
        if (!viewController) {
            viewController = new FXViewController_1.FXViewController(fxViewId, this.createNotifyFn(fxViewId));
            this.viewControllerMap.set(fxViewId, viewController);
        }
        this.fxViewIdQueue.remove(fxViewId);
        this.fxViewIdQueue.enqueue(fxViewId);
        this.viewLifecycleCallbacks.forEach((callback) => {
            var _a;
            (_a = callback.didMount) === null || _a === void 0 ? void 0 : _a.call(callback, fxViewId);
        });
        return viewController;
    }
    /**
     * 注销视图（FXView 卸载时调用）
     * @param fxViewId 视图 ID
     * @returns 是否成功注销
     */
    unregisterView(fxViewId) {
        FXLogger_1.default.log("FXViewManager", "unregisterView", fxViewId);
        const viewController = this.getViewController(fxViewId);
        if (!viewController) {
            FXLogger_1.default.warn("FXViewManager", `FXView ${fxViewId} not found, cannot unregister`);
            return false;
        }
        // 清空所有组件
        viewController.clearAll();
        // 清理该 view 的所有订阅者
        this.clearListeners(fxViewId);
        // 从队列中移除
        this.fxViewIdQueue.remove(fxViewId);
        // 从 Map 中删除
        this.viewControllerMap.delete(fxViewId);
        this.viewLifecycleCallbacks.forEach((callback) => {
            var _a;
            (_a = callback.willUnmount) === null || _a === void 0 ? void 0 : _a.call(callback, fxViewId);
        });
        return true;
    }
    /**
     * 注册生命周期回调
     * @param callbacks 生命周期回调
     */
    registerLifecycleCallbacks(callbacks) {
        FXLogger_1.default.log("FXViewManager", "registerLifecycleCallbacks");
        this.viewLifecycleCallbacks.push(callbacks);
    }
    /**
     * 注销生命周期回调
     * @param callbacks 生命周期回调
     */
    unregisterLifecycleCallbacks(callbacks) {
        FXLogger_1.default.log("FXViewManager", "unregisterLifecycleCallbacks");
        this.viewLifecycleCallbacks = this.viewLifecycleCallbacks.filter((callback) => callback !== callbacks);
    }
    /**
     * 获取最近使用的视图 ID（栈顶）
     * @returns 最近的视图 ID 或 null
     */
    getLatestFXViewId() {
        return this.fxViewIdQueue.peek() || null;
    }
    /**
     * 获取组件列表
     * @param fxViewId 视图 ID（可选，使用最近的视图）
     * @param categoryId 分类 ID（可选）
     * @returns 组件列表
     */
    getComponents(fxViewId, categoryId) {
        FXLogger_1.default.log("FXViewManager", "getComponents", { fxViewId, categoryId });
        const finalFXViewId = fxViewId || this.getLatestFXViewId();
        if (!finalFXViewId) {
            FXLogger_1.default.warn("FXViewManager", "No FXView available");
            return [];
        }
        const viewController = this.getViewController(finalFXViewId);
        if (!viewController) {
            FXLogger_1.default.warn("FXViewManager", `FXViewController ${finalFXViewId} not found`);
            return [];
        }
        return viewController.getComponents(categoryId);
    }
    /**
     * 获取组件数量
     * @param fxViewId 视图 ID（可选，使用最近的视图）
     * @returns 组件数量
     */
    getComponentCount(fxViewId) {
        var _a;
        const viewController = this.getViewController(fxViewId);
        return (_a = viewController === null || viewController === void 0 ? void 0 : viewController.getComponentCount()) !== null && _a !== void 0 ? _a : 0;
    }
    /**
     * 获取可见组件数量
     * @param fxViewId 视图 ID（可选，使用最近的视图）
     * @returns 可见组件数量
     */
    getVisibleComponentCount(fxViewId) {
        var _a;
        const viewController = this.getViewController(fxViewId);
        return (_a = viewController === null || viewController === void 0 ? void 0 : viewController.getVisibleComponentCount()) !== null && _a !== void 0 ? _a : 0;
    }
    /**
     * 检查组件是否存在
     * @param componentId 组件 ID
     * @param fxViewId 视图 ID（可选，使用最近的视图）
     * @param categoryId 分类 ID（可选）
     * @returns 是否存在
     */
    hasComponent(componentId, fxViewId, categoryId) {
        var _a;
        const viewController = this.getViewController(fxViewId);
        return (_a = viewController === null || viewController === void 0 ? void 0 : viewController.hasComponent(componentId, categoryId)) !== null && _a !== void 0 ? _a : false;
    }
    /**
     * 检查组件是否可见
     * @param componentId 组件 ID
     * @param fxViewId 视图 ID（可选，使用最近的视图）
     * @param categoryId 分类 ID（可选）
     * @returns 是否可见
     */
    isComponentVisible(componentId, fxViewId, categoryId) {
        var _a;
        const viewController = this.getViewController(fxViewId);
        return (_a = viewController === null || viewController === void 0 ? void 0 : viewController.isComponentVisible(componentId, categoryId)) !== null && _a !== void 0 ? _a : false;
    }
    //#endregion
    //#region ========== 私有方法 ==========
    /**
     * 获取视图控制器
     * @param fxViewId 视图 ID（可选，使用最近的视图）
     * @returns 视图控制器或 null
     */
    getViewController(fxViewId) {
        const finalFXViewId = fxViewId || this.getLatestFXViewId();
        if (!finalFXViewId) {
            FXLogger_1.default.warn("FXViewManager", "getViewController: no fxViewId available");
            return null;
        }
        return this.viewControllerMap.get(finalFXViewId) || null;
    }
    /**
     * 获取或创建视图控制器
     * @param fxViewId 视图 ID（可选，使用最近的视图或创建新的）
     * @returns 视图控制器
     */
    getViewControllerOrCreate(fxViewId) {
        const finalFXViewId = fxViewId || this.getLatestFXViewId() || this.autoFXViewId();
        let viewController = this.viewControllerMap.get(finalFXViewId);
        if (!viewController) {
            FXLogger_1.default.warn("FXViewManager", `FXViewController ${finalFXViewId} not registered, creating a temporary one`);
            viewController = new FXViewController_1.FXViewController(finalFXViewId, this.createNotifyFn(finalFXViewId));
            this.viewControllerMap.set(finalFXViewId, viewController);
        }
        return viewController;
    }
    /**
     * 自动生成 fxViewId
     * @returns 生成的 fxViewId
     */
    autoFXViewId() {
        return `fxView_${Date.now()}_${Math.random().toString(36).substring(2, 9)}`;
    }
}
exports.FXViewManager = FXViewManager;
const FXManager = FXViewManager.getInstance();
exports.default = FXManager;

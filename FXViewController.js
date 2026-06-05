"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.FXViewController = void 0;
const PriorityQueue_1 = require("./queue/PriorityQueue");
const FXLogger_1 = __importDefault(require("./logger/FXLogger"));
class FXViewController {
    constructor(fxViewId, notifyFn) {
        // 存储各分类的数据：Map<categoryId, CategoryData>
        this.categoryMap = new Map();
        this.fxViewId = fxViewId;
        this.notifyFn = notifyFn;
    }
    //#region ========== 主要 API 方法 ==========
    /**
     * 创建并显示组件
     * @param component 组件内容
     * @param categoryId 分类 ID（可选，默认 "default"）
     * @param componentId 组件 ID（可选，自动生成）
     * @returns 组件控制器
     */
    add(component, categoryId, componentId) {
        const finalCategoryId = categoryId || "default";
        FXLogger_1.default.info("FXViewController.add", `[${this.fxViewId}]`, {
            categoryId: finalCategoryId,
            componentId,
        });
        const { componentMap, componentQueue } = this.getOrCreateCategory(finalCategoryId);
        const finalComponentId = componentId || this.autoComponentId();
        // 如果组件已存在，先移除旧的
        if (componentMap.has(finalComponentId)) {
            FXLogger_1.default.warn(`Component ${finalComponentId} already exists, removing old one`);
            this.removeComponent(finalCategoryId, finalComponentId);
        }
        const componentItem = {
            componentId: finalComponentId,
            component,
            visible: true, // add 默认可见
        };
        componentMap.set(finalComponentId, componentItem);
        componentQueue.enqueue(componentItem);
        this.notifyFn();
        return this.createController(finalCategoryId, finalComponentId);
    }
    /**
     * 创建但不显示组件
     * @param component 组件内容
     * @param categoryId 分类 ID（可选，默认 "default"）
     * @param componentId 组件 ID（可选，自动生成）
     * @returns 组件控制器
     */
    build(component, categoryId, componentId) {
        const finalCategoryId = categoryId || "default";
        FXLogger_1.default.info("FXViewController.build", `[${this.fxViewId}]`, {
            categoryId: finalCategoryId,
            componentId,
        });
        const { componentMap, componentQueue } = this.getOrCreateCategory(finalCategoryId);
        const finalComponentId = componentId || this.autoComponentId();
        // 如果组件已存在，先移除旧的
        if (componentMap.has(finalComponentId)) {
            FXLogger_1.default.warn(`Component ${finalComponentId} already exists, removing old one`);
            this.removeComponent(finalCategoryId, finalComponentId);
        }
        const componentItem = {
            componentId: finalComponentId,
            component,
            visible: false, // build 默认不可见
        };
        componentMap.set(finalComponentId, componentItem);
        componentQueue.enqueue(componentItem);
        // build 不触发更新，因为组件不可见
        return this.createController(finalCategoryId, finalComponentId);
    }
    /**
     * 显示已存在的组件
     * @param componentId 组件 ID
     * @param categoryId 分类 ID（可选，默认 "default"）
     */
    show(componentId, categoryId) {
        FXLogger_1.default.info("FXViewController.show", `[${this.fxViewId}]`, {
            categoryId,
            componentId,
        });
        const data = this.getCategory(categoryId);
        if (!data) {
            FXLogger_1.default.warn(`Category ${categoryId || "default"} not found in view ${this.fxViewId}`);
            return;
        }
        const componentItem = data.componentMap.get(componentId);
        if (!componentItem) {
            FXLogger_1.default.warn(`Component ${componentId} not found in category ${categoryId || "default"}`);
            return;
        }
        if (componentItem.visible) {
            FXLogger_1.default.info(`Component ${componentId} is already visible`);
            return;
        }
        componentItem.visible = true;
        this.notifyFn();
    }
    /**
     * 隐藏但不删除组件
     * @param componentId 组件 ID
     * @param categoryId 分类 ID（可选，默认 "default"）
     */
    hide(componentId, categoryId) {
        FXLogger_1.default.info("FXViewController.hide", `[${this.fxViewId}]`, {
            categoryId,
            componentId,
        });
        const data = this.getCategory(categoryId);
        if (!data) {
            FXLogger_1.default.warn(`Category ${categoryId || "default"} not found in view ${this.fxViewId}`);
            return;
        }
        const componentItem = data.componentMap.get(componentId);
        if (!componentItem) {
            FXLogger_1.default.warn(`Component ${componentId} not found in category ${categoryId || "default"}`);
            return;
        }
        if (!componentItem.visible) {
            FXLogger_1.default.info(`Component ${componentId} is already hidden`);
            return;
        }
        componentItem.visible = false;
        this.notifyFn();
    }
    /**
     * 更新组件内容
     * @param componentId 组件 ID
     * @param component 新的组件内容
     * @param categoryId 分类 ID（可选，默认 "default"）
     */
    update(componentId, component, categoryId) {
        FXLogger_1.default.info("FXViewController.update", `[${this.fxViewId}]`, {
            categoryId,
            componentId,
        });
        const data = this.getCategory(categoryId);
        if (!data) {
            FXLogger_1.default.warn(`Category ${categoryId || "default"} not found in view ${this.fxViewId}`);
            return;
        }
        const componentItem = data.componentMap.get(componentId);
        if (!componentItem) {
            FXLogger_1.default.warn(`Component ${componentId} not found in category ${categoryId || "default"}`);
            return;
        }
        componentItem.component = component;
        // 只有在组件可见时才触发更新
        if (componentItem.visible) {
            this.notifyFn();
        }
        else {
            FXLogger_1.default.info(`Component ${componentId} is hidden, update without re-render`);
        }
    }
    /**
     * 彻底删除组件
     * @param componentId 组件 ID
     * @param categoryId 分类 ID（可选，默认 "default"）
     */
    remove(componentId, categoryId) {
        FXLogger_1.default.info("FXViewController.remove", `[${this.fxViewId}]`, {
            categoryId,
            componentId,
        });
        const finalCategoryId = categoryId || "default";
        const data = this.categoryMap.get(finalCategoryId);
        if (!data) {
            FXLogger_1.default.warn(`Category ${finalCategoryId} not found in view ${this.fxViewId}`);
            return;
        }
        const componentItem = data.componentMap.get(componentId);
        if (!componentItem) {
            FXLogger_1.default.warn(`Component ${componentId} not found in category ${finalCategoryId}`);
            return;
        }
        // 从 Map 和队列中删除
        data.componentMap.delete(componentId);
        data.componentQueue.remove(componentItem);
        // 如果该分类没有组件了，清理分类数据
        if (data.componentMap.size === 0) {
            this.categoryMap.delete(finalCategoryId);
        }
        this.notifyFn();
    }
    /**
     * 移除最后一个组件（向后兼容）
     * @param categoryId 分类 ID（可选，默认 "default"）
     */
    removeLast(categoryId) {
        FXLogger_1.default.info("FXViewController.removeLast", `[${this.fxViewId}]`, {
            categoryId,
        });
        const data = this.getCategory(categoryId);
        if (!data) {
            FXLogger_1.default.warn(`Category ${categoryId || "default"} not found in view ${this.fxViewId}`);
            return;
        }
        const lastComponent = data.componentQueue.peek();
        if (!lastComponent) {
            FXLogger_1.default.warn(`No component to remove in category ${categoryId || "default"}`);
            return;
        }
        this.remove(lastComponent.componentId, categoryId);
    }
    /**
     * 清空所有分类的所有组件
     */
    clearAll() {
        FXLogger_1.default.info("FXViewController.clearAll", `[${this.fxViewId}]`);
        const hadComponents = this.categoryMap.size > 0;
        this.categoryMap.clear();
        if (hadComponents) {
            this.notifyFn();
        }
    }
    /**
     * 清空指定分类的所有组件
     * @param categoryId 分类 ID
     */
    clearCategory(categoryId) {
        const finalCategoryId = categoryId || "default";
        FXLogger_1.default.info("FXViewController.clearCategory", `[${this.fxViewId}]`, {
            categoryId: finalCategoryId,
        });
        if (!this.categoryMap.has(finalCategoryId)) {
            FXLogger_1.default.warn(`Category ${finalCategoryId} not found in view ${this.fxViewId}`);
            return;
        }
        this.categoryMap.delete(finalCategoryId);
        this.notifyFn();
    }
    /**
     * 获取组件列表
     * @param categoryId 分类 ID（可选，不传则返回所有分类的组件）
     * @returns 组件列表
     */
    getComponents(categoryId) {
        const result = [];
        this.categoryMap.forEach((data, category) => {
            if (categoryId && categoryId !== category) {
                return;
            }
            result.push(...data.componentQueue.getAll());
        });
        return result;
    }
    /**
     * 获取总组件数量
     * @returns 组件数量
     */
    getComponentCount() {
        let count = 0;
        this.categoryMap.forEach((data) => {
            count += data.componentMap.size;
        });
        return count;
    }
    /**
     * 获取可见组件数量
     * @returns 可见组件数量
     */
    getVisibleComponentCount() {
        let count = 0;
        this.categoryMap.forEach((data) => {
            for (const item of data.componentMap.values()) {
                if (item.visible)
                    count++;
            }
        });
        return count;
    }
    /**
     * 检查组件是否存在
     * @param componentId 组件 ID
     * @param categoryId 分类 ID（可选）
     * @returns 是否存在
     */
    hasComponent(componentId, categoryId) {
        var _a;
        if (categoryId) {
            const data = this.getCategory(categoryId);
            return (_a = data === null || data === void 0 ? void 0 : data.componentMap.has(componentId)) !== null && _a !== void 0 ? _a : false;
        }
        for (const data of this.categoryMap.values()) {
            if (data.componentMap.has(componentId)) {
                return true;
            }
        }
        return false;
    }
    /**
     * 检查组件是否可见
     * @param componentId 组件 ID
     * @param categoryId 分类 ID（可选）
     * @returns 是否可见
     */
    isComponentVisible(componentId, categoryId) {
        var _a, _b, _c;
        if (categoryId) {
            const data = this.getCategory(categoryId);
            return (_b = (_a = data === null || data === void 0 ? void 0 : data.componentMap.get(componentId)) === null || _a === void 0 ? void 0 : _a.visible) !== null && _b !== void 0 ? _b : false;
        }
        for (const data of this.categoryMap.values()) {
            const item = data.componentMap.get(componentId);
            if (item)
                return (_c = item.visible) !== null && _c !== void 0 ? _c : false;
        }
        return false;
    }
    //#endregion
    //#region ========== 私有方法 ==========
    /**
     * 获取分类数据
     * @param categoryId 分类 ID
     * @returns 分类数据或 null
     */
    getCategory(categoryId) {
        const finalCategoryId = categoryId || "default";
        return this.categoryMap.get(finalCategoryId) || null;
    }
    /**
     * 获取或创建分类数据
     * @param categoryId 分类 ID
     * @returns 分类数据
     */
    getOrCreateCategory(categoryId) {
        const finalCategoryId = categoryId || "default";
        let data = this.categoryMap.get(finalCategoryId);
        if (!data) {
            data = {
                componentMap: new Map(),
                componentQueue: new PriorityQueue_1.PriorityQueue(PriorityQueue_1.HeapType.MAX_HEAP, PriorityQueue_1.PriorityOrder.FIFO),
            };
            this.categoryMap.set(finalCategoryId, data);
        }
        return data;
    }
    /**
     * 内部移除组件（不触发空分类清理，供 add/build 的覆盖逻辑使用）
     */
    removeComponent(categoryId, componentId) {
        const finalCategoryId = categoryId || "default";
        const data = this.categoryMap.get(finalCategoryId);
        if (!data)
            return;
        const componentItem = data.componentMap.get(componentId);
        if (!componentItem)
            return;
        data.componentMap.delete(componentId);
        data.componentQueue.remove(componentItem);
        if (data.componentMap.size === 0) {
            this.categoryMap.delete(finalCategoryId);
        }
    }
    /**
     * 创建组件控制器
     * @param categoryId 分类 ID
     * @param componentId 组件 ID
     * @returns 组件控制器
     */
    createController(categoryId, componentId) {
        FXLogger_1.default.info("FXViewController.createController", `[${this.fxViewId}]`, {
            categoryId,
            componentId,
        });
        return {
            show: () => this.show(componentId, categoryId),
            hide: () => this.hide(componentId, categoryId),
            remove: () => this.remove(componentId, categoryId),
            update: (component) => this.update(componentId, component, categoryId),
            getFxViewId: () => this.fxViewId,
            getCategoryId: () => categoryId,
            getComponentId: () => componentId,
            getComponent: () => {
                var _a;
                const data = this.categoryMap.get(categoryId);
                return (_a = data === null || data === void 0 ? void 0 : data.componentMap.get(componentId)) === null || _a === void 0 ? void 0 : _a.component;
            },
            isVisible: () => this.isComponentVisible(componentId, categoryId),
            exists: () => this.hasComponent(componentId, categoryId),
        };
    }
    /**
     * 自动生成 componentId
     * @returns 生成的 componentId
     */
    autoComponentId() {
        return `component_${Date.now()}_${Math.random()
            .toString(36)
            .substring(2, 9)}`;
    }
    /**
     * 注册更新回调（已废弃：改用构造函数注入的 notifyFn）
     * @deprecated 使用构造函数的 notifyFn 参数替代
     */
    registerUpdateCallback(_callback) {
        // 保留方法签名以向后兼容，但不再使用
    }
}
exports.FXViewController = FXViewController;

import React from "react";
import { FXComponentController, FXComponentItem } from "./types";
import { HeapType, PriorityOrder, PriorityQueue } from "./queue/PriorityQueue";
import logger from "./logger/FXLogger";

/**
 * 分类数据：每个分类包含组件 Map 和优先队列
 */
interface CategoryData {
  componentMap: Map<string, FXComponentItem>;
  componentQueue: PriorityQueue<FXComponentItem>;
}

export class FXViewController {
  public fxViewId: string;

  // 通知函数：数据变更时调用，由 Manager 注入
  private notifyFn: () => void;

  // 存储各分类的数据：Map<categoryId, CategoryData>
  private categoryMap: Map<string, CategoryData> = new Map();

  constructor(fxViewId: string, notifyFn: () => void) {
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
  add(
    component: React.ReactNode,
    categoryId?: string,
    componentId?: string,
  ): FXComponentController {
    const finalCategoryId = categoryId || "default";

    logger.info("FXViewController.add", `[${this.fxViewId}]`, {
      categoryId: finalCategoryId,
      componentId,
    });

    const { componentMap, componentQueue } = this.getOrCreateCategory(finalCategoryId);
    const finalComponentId = componentId || this.autoComponentId();

    // 如果组件已存在，先移除旧的
    if (componentMap.has(finalComponentId)) {
      logger.warn(`Component ${finalComponentId} already exists, removing old one`);
      this.removeComponent(finalCategoryId, finalComponentId);
    }

    const componentItem: FXComponentItem = {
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
  build(
    component: React.ReactNode,
    categoryId?: string,
    componentId?: string,
  ): FXComponentController {
    const finalCategoryId = categoryId || "default";

    logger.info("FXViewController.build", `[${this.fxViewId}]`, {
      categoryId: finalCategoryId,
      componentId,
    });

    const { componentMap, componentQueue } = this.getOrCreateCategory(finalCategoryId);
    const finalComponentId = componentId || this.autoComponentId();

    // 如果组件已存在，先移除旧的
    if (componentMap.has(finalComponentId)) {
      logger.warn(`Component ${finalComponentId} already exists, removing old one`);
      this.removeComponent(finalCategoryId, finalComponentId);
    }

    const componentItem: FXComponentItem = {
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
  show(componentId: string, categoryId?: string): void {
    logger.info("FXViewController.show", `[${this.fxViewId}]`, {
      categoryId,
      componentId,
    });

    const data = this.getCategory(categoryId);
    if (!data) {
      logger.warn(`Category ${categoryId || "default"} not found in view ${this.fxViewId}`);
      return;
    }

    const componentItem = data.componentMap.get(componentId);
    if (!componentItem) {
      logger.warn(`Component ${componentId} not found in category ${categoryId || "default"}`);
      return;
    }

    if (componentItem.visible) {
      logger.info(`Component ${componentId} is already visible`);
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
  hide(componentId: string, categoryId?: string): void {
    logger.info("FXViewController.hide", `[${this.fxViewId}]`, {
      categoryId,
      componentId,
    });

    const data = this.getCategory(categoryId);
    if (!data) {
      logger.warn(`Category ${categoryId || "default"} not found in view ${this.fxViewId}`);
      return;
    }

    const componentItem = data.componentMap.get(componentId);
    if (!componentItem) {
      logger.warn(`Component ${componentId} not found in category ${categoryId || "default"}`);
      return;
    }

    if (!componentItem.visible) {
      logger.info(`Component ${componentId} is already hidden`);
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
  update(
    componentId: string,
    component: React.ReactNode,
    categoryId?: string,
  ): void {
    logger.info("FXViewController.update", `[${this.fxViewId}]`, {
      categoryId,
      componentId,
    });

    const data = this.getCategory(categoryId);
    if (!data) {
      logger.warn(`Category ${categoryId || "default"} not found in view ${this.fxViewId}`);
      return;
    }

    const componentItem = data.componentMap.get(componentId);
    if (!componentItem) {
      logger.warn(`Component ${componentId} not found in category ${categoryId || "default"}`);
      return;
    }

    componentItem.component = component;

    // 只有在组件可见时才触发更新
    if (componentItem.visible) {
      this.notifyFn();
    } else {
      logger.info(`Component ${componentId} is hidden, update without re-render`);
    }
  }

  /**
   * 彻底删除组件
   * @param componentId 组件 ID
   * @param categoryId 分类 ID（可选，默认 "default"）
   */
  remove(componentId: string, categoryId?: string): void {
    logger.info("FXViewController.remove", `[${this.fxViewId}]`, {
      categoryId,
      componentId,
    });

    const finalCategoryId = categoryId || "default";
    const data = this.categoryMap.get(finalCategoryId);

    if (!data) {
      logger.warn(`Category ${finalCategoryId} not found in view ${this.fxViewId}`);
      return;
    }

    const componentItem = data.componentMap.get(componentId);
    if (!componentItem) {
      logger.warn(`Component ${componentId} not found in category ${finalCategoryId}`);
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
  removeLast(categoryId?: string): void {
    logger.info("FXViewController.removeLast", `[${this.fxViewId}]`, {
      categoryId,
    });

    const data = this.getCategory(categoryId);
    if (!data) {
      logger.warn(`Category ${categoryId || "default"} not found in view ${this.fxViewId}`);
      return;
    }

    const lastComponent = data.componentQueue.peek();
    if (!lastComponent) {
      logger.warn(`No component to remove in category ${categoryId || "default"}`);
      return;
    }

    this.remove(lastComponent.componentId, categoryId);
  }

  /**
   * 清空所有分类的所有组件
   */
  clearAll(): void {
    logger.info("FXViewController.clearAll", `[${this.fxViewId}]`);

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
  clearCategory(categoryId?: string): void {
    const finalCategoryId = categoryId || "default";
    logger.info("FXViewController.clearCategory", `[${this.fxViewId}]`, {
      categoryId: finalCategoryId,
    });

    if (!this.categoryMap.has(finalCategoryId)) {
      logger.warn(`Category ${finalCategoryId} not found in view ${this.fxViewId}`);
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
  getComponents(categoryId?: string): FXComponentItem[] {
    const result: FXComponentItem[] = [];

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
  getComponentCount(): number {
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
  getVisibleComponentCount(): number {
    let count = 0;
    this.categoryMap.forEach((data) => {
      for (const item of data.componentMap.values()) {
        if (item.visible) count++;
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
  hasComponent(componentId: string, categoryId?: string): boolean {
    if (categoryId) {
      const data = this.getCategory(categoryId);
      return data?.componentMap.has(componentId) ?? false;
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
  isComponentVisible(componentId: string, categoryId?: string): boolean {
    if (categoryId) {
      const data = this.getCategory(categoryId);
      return data?.componentMap.get(componentId)?.visible ?? false;
    }

    for (const data of this.categoryMap.values()) {
      const item = data.componentMap.get(componentId);
      if (item) return item.visible ?? false;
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
  private getCategory(categoryId?: string): CategoryData | null {
    const finalCategoryId = categoryId || "default";
    return this.categoryMap.get(finalCategoryId) || null;
  }

  /**
   * 获取或创建分类数据
   * @param categoryId 分类 ID
   * @returns 分类数据
   */
  private getOrCreateCategory(categoryId?: string): CategoryData {
    const finalCategoryId = categoryId || "default";

    let data = this.categoryMap.get(finalCategoryId);
    if (!data) {
      data = {
        componentMap: new Map(),
        componentQueue: new PriorityQueue(HeapType.MAX_HEAP, PriorityOrder.FIFO),
      };
      this.categoryMap.set(finalCategoryId, data);
    }

    return data;
  }

  /**
   * 内部移除组件（不触发空分类清理，供 add/build 的覆盖逻辑使用）
   */
  private removeComponent(categoryId: string | undefined, componentId: string): void {
    const finalCategoryId = categoryId || "default";

    const data = this.categoryMap.get(finalCategoryId);
    if (!data) return;

    const componentItem = data.componentMap.get(componentId);
    if (!componentItem) return;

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
  private createController(categoryId: string, componentId: string): FXComponentController {
    logger.info("FXViewController.createController", `[${this.fxViewId}]`, {
      categoryId,
      componentId,
    });

    return {
      show: () => this.show(componentId, categoryId),
      hide: () => this.hide(componentId, categoryId),
      remove: () => this.remove(componentId, categoryId),
      update: (component: React.ReactNode) => this.update(componentId, component, categoryId),
      getFxViewId: () => this.fxViewId,
      getCategoryId: () => categoryId,
      getComponentId: () => componentId,
      getComponent: () => {
        const data = this.categoryMap.get(categoryId);
        return data?.componentMap.get(componentId)?.component;
      },
      isVisible: () => this.isComponentVisible(componentId, categoryId),
      exists: () => this.hasComponent(componentId, categoryId),
    };
  }

  /**
   * 自动生成 componentId
   * @returns 生成的 componentId
   */
  private autoComponentId(): string {
    return `component_${Date.now()}_${Math.random()
      .toString(36)
      .substring(2, 9)}`;
  }

  /**
   * 注册更新回调（已废弃：改用构造函数注入的 notifyFn）
   * @deprecated 使用构造函数的 notifyFn 参数替代
   */
  registerUpdateCallback(_callback?: () => void): void {
    // 保留方法签名以向后兼容，但不再使用
  }

  //#endregion
}

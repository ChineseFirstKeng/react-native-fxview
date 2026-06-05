import React from "react";
import { FXComponentController, FXComponentItem } from "./types";
export declare class FXViewController {
    fxViewId: string;
    private notifyFn;
    private categoryMap;
    constructor(fxViewId: string, notifyFn: () => void);
    /**
     * 创建并显示组件
     * @param component 组件内容
     * @param categoryId 分类 ID（可选，默认 "default"）
     * @param componentId 组件 ID（可选，自动生成）
     * @returns 组件控制器
     */
    add(component: React.ReactNode, categoryId?: string, componentId?: string): FXComponentController;
    /**
     * 创建但不显示组件
     * @param component 组件内容
     * @param categoryId 分类 ID（可选，默认 "default"）
     * @param componentId 组件 ID（可选，自动生成）
     * @returns 组件控制器
     */
    build(component: React.ReactNode, categoryId?: string, componentId?: string): FXComponentController;
    /**
     * 显示已存在的组件
     * @param componentId 组件 ID
     * @param categoryId 分类 ID（可选，默认 "default"）
     */
    show(componentId: string, categoryId?: string): void;
    /**
     * 隐藏但不删除组件
     * @param componentId 组件 ID
     * @param categoryId 分类 ID（可选，默认 "default"）
     */
    hide(componentId: string, categoryId?: string): void;
    /**
     * 更新组件内容
     * @param componentId 组件 ID
     * @param component 新的组件内容
     * @param categoryId 分类 ID（可选，默认 "default"）
     */
    update(componentId: string, component: React.ReactNode, categoryId?: string): void;
    /**
     * 彻底删除组件
     * @param componentId 组件 ID
     * @param categoryId 分类 ID（可选，默认 "default"）
     */
    remove(componentId: string, categoryId?: string): void;
    /**
     * 移除最后一个组件（向后兼容）
     * @param categoryId 分类 ID（可选，默认 "default"）
     */
    removeLast(categoryId?: string): void;
    /**
     * 清空所有分类的所有组件
     */
    clearAll(): void;
    /**
     * 清空指定分类的所有组件
     * @param categoryId 分类 ID
     */
    clearCategory(categoryId?: string): void;
    /**
     * 获取组件列表
     * @param categoryId 分类 ID（可选，不传则返回所有分类的组件）
     * @returns 组件列表
     */
    getComponents(categoryId?: string): FXComponentItem[];
    /**
     * 获取总组件数量
     * @returns 组件数量
     */
    getComponentCount(): number;
    /**
     * 获取可见组件数量
     * @returns 可见组件数量
     */
    getVisibleComponentCount(): number;
    /**
     * 检查组件是否存在
     * @param componentId 组件 ID
     * @param categoryId 分类 ID（可选）
     * @returns 是否存在
     */
    hasComponent(componentId: string, categoryId?: string): boolean;
    /**
     * 检查组件是否可见
     * @param componentId 组件 ID
     * @param categoryId 分类 ID（可选）
     * @returns 是否可见
     */
    isComponentVisible(componentId: string, categoryId?: string): boolean;
    /**
     * 获取分类数据
     * @param categoryId 分类 ID
     * @returns 分类数据或 null
     */
    private getCategory;
    /**
     * 获取或创建分类数据
     * @param categoryId 分类 ID
     * @returns 分类数据
     */
    private getOrCreateCategory;
    /**
     * 内部移除组件（不触发空分类清理，供 add/build 的覆盖逻辑使用）
     */
    private removeComponent;
    /**
     * 创建组件控制器
     * @param categoryId 分类 ID
     * @param componentId 组件 ID
     * @returns 组件控制器
     */
    private createController;
    /**
     * 自动生成 componentId
     * @returns 生成的 componentId
     */
    private autoComponentId;
    /**
     * 注册更新回调（已废弃：改用构造函数注入的 notifyFn）
     * @deprecated 使用构造函数的 notifyFn 参数替代
     */
    registerUpdateCallback(_callback?: () => void): void;
}
//# sourceMappingURL=FXViewController.d.ts.map
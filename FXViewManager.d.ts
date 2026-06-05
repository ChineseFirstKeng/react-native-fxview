import React from "react";
import { FXComponentController, FXComponentItem, FXLifecycleCallbacks } from "./types";
import { FXViewController } from "./FXViewController";
export declare class FXViewManager {
    private static instance;
    private viewControllerMap;
    private fxViewIdQueue;
    private viewLifecycleCallbacks;
    private listeners;
    static getInstance(): FXViewManager;
    /**
     * 订阅指定 view 的数据变更
     * @param fxViewId 视图 ID
     * @param callback 变更回调
     * @returns 取消订阅函数
     */
    subscribe(fxViewId: string, callback: () => void): () => void;
    /**
     * 通知指定 view 的所有订阅者数据已变更
     * @param fxViewId 视图 ID
     */
    private notify;
    /**
     * 创建绑定到指定 viewId 的通知函数，供 ViewController 使用
     * @param fxViewId 视图 ID
     */
    private createNotifyFn;
    /**
     * 清理指定 viewId 的所有订阅者
     * @param fxViewId 视图 ID
     */
    private clearListeners;
    /**
     * 创建并显示组件
     * @param component 组件内容
     * @param fxViewId 视图 ID（可选，使用最近的视图）
     * @param categoryId 分类 ID（可选，默认 "default"）
     * @param componentId 组件 ID（可选，自动生成）
     * @returns 组件控制器
     */
    add(component: React.ReactNode, fxViewId?: string, categoryId?: string, componentId?: string): FXComponentController;
    /**
     * 创建但不显示组件
     * @param component 组件内容
     * @param fxViewId 视图 ID（可选，使用最近的视图）
     * @param categoryId 分类 ID（可选，默认 "default"）
     * @param componentId 组件 ID（可选，自动生成）
     * @returns 组件控制器
     */
    build(component: React.ReactNode, fxViewId?: string, categoryId?: string, componentId?: string): FXComponentController;
    /**
     * 显示已存在的组件
     * @param componentId 组件 ID
     * @param fxViewId 视图 ID（可选，使用最近的视图）
     * @param categoryId 分类 ID（可选，默认 "default"）
     */
    show(componentId: string, fxViewId?: string, categoryId?: string): void;
    /**
     * 隐藏但不删除组件
     * @param componentId 组件 ID
     * @param fxViewId 视图 ID（可选，使用最近的视图）
     * @param categoryId 分类 ID（可选，默认 "default"）
     */
    hide(componentId: string, fxViewId?: string, categoryId?: string): void;
    /**
     * 更新组件内容
     * @param componentId 组件 ID
     * @param component 新的组件内容
     * @param fxViewId 视图 ID（可选，使用最近的视图）
     * @param categoryId 分类 ID（可选，默认 "default"）
     */
    update(componentId: string, component: React.ReactNode, fxViewId?: string, categoryId?: string): void;
    /**
     * 彻底删除组件
     * @param componentId 组件 ID
     * @param fxViewId 视图 ID（可选，使用最近的视图）
     * @param categoryId 分类 ID（可选，默认 "default"）
     */
    remove(componentId: string, fxViewId?: string, categoryId?: string): void;
    /**
     * 移除最后一个组件（向后兼容）
     * @param fxViewId 视图 ID（可选，使用最近的视图）
     * @param categoryId 分类 ID（可选，默认 "default"）
     */
    removeLast(fxViewId?: string, categoryId?: string): void;
    /**
     * 清空指定视图的所有组件
     * @param fxViewId 视图 ID（可选，清空所有视图）
     */
    clearAll(fxViewId?: string): void;
    /**
     * 清空指定分类的所有组件
     * @param categoryId 分类 ID
     * @param fxViewId 视图 ID（可选，使用最近的视图）
     */
    clearCategory(categoryId: string, fxViewId?: string): void;
    /**
     * 注册视图（FXView 挂载时调用）
     * @param fxViewId 视图 ID
     * @returns 视图控制器
     */
    registerView(fxViewId: string): FXViewController;
    /**
     * 注销视图（FXView 卸载时调用）
     * @param fxViewId 视图 ID
     * @returns 是否成功注销
     */
    unregisterView(fxViewId: string): boolean;
    /**
     * 注册生命周期回调
     * @param callbacks 生命周期回调
     */
    registerLifecycleCallbacks(callbacks: FXLifecycleCallbacks): void;
    /**
     * 注销生命周期回调
     * @param callbacks 生命周期回调
     */
    unregisterLifecycleCallbacks(callbacks: FXLifecycleCallbacks): void;
    /**
     * 获取最近使用的视图 ID（栈顶）
     * @returns 最近的视图 ID 或 null
     */
    getLatestFXViewId(): string | null;
    /**
     * 获取组件列表
     * @param fxViewId 视图 ID（可选，使用最近的视图）
     * @param categoryId 分类 ID（可选）
     * @returns 组件列表
     */
    getComponents(fxViewId?: string, categoryId?: string): FXComponentItem[];
    /**
     * 获取组件数量
     * @param fxViewId 视图 ID（可选，使用最近的视图）
     * @returns 组件数量
     */
    getComponentCount(fxViewId?: string): number;
    /**
     * 获取可见组件数量
     * @param fxViewId 视图 ID（可选，使用最近的视图）
     * @returns 可见组件数量
     */
    getVisibleComponentCount(fxViewId?: string): number;
    /**
     * 检查组件是否存在
     * @param componentId 组件 ID
     * @param fxViewId 视图 ID（可选，使用最近的视图）
     * @param categoryId 分类 ID（可选）
     * @returns 是否存在
     */
    hasComponent(componentId: string, fxViewId?: string, categoryId?: string): boolean;
    /**
     * 检查组件是否可见
     * @param componentId 组件 ID
     * @param fxViewId 视图 ID（可选，使用最近的视图）
     * @param categoryId 分类 ID（可选）
     * @returns 是否可见
     */
    isComponentVisible(componentId: string, fxViewId?: string, categoryId?: string): boolean;
    /**
     * 获取视图控制器
     * @param fxViewId 视图 ID（可选，使用最近的视图）
     * @returns 视图控制器或 null
     */
    private getViewController;
    /**
     * 获取或创建视图控制器
     * @param fxViewId 视图 ID（可选，使用最近的视图或创建新的）
     * @returns 视图控制器
     */
    private getViewControllerOrCreate;
    /**
     * 自动生成 fxViewId
     * @returns 生成的 fxViewId
     */
    private autoFXViewId;
}
declare const FXManager: FXViewManager;
export default FXManager;
//# sourceMappingURL=FXViewManager.d.ts.map
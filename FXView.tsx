import React, { Component } from "react";
import { View, ViewProps } from "react-native";
import { FXComponentItem } from "./types";
import FXManager from "./FXViewManager";
import logger from "./logger/FXLogger";

interface FXViewProps extends ViewProps {
  fxViewId?: string; // 动态标识属性，可选
}

interface FXViewState {
  components: FXComponentItem[];
}

export default class FXView extends Component<FXViewProps, FXViewState> {
  state: FXViewState = {
    components: [],
  };

  private viewId: string;
  private mounted: boolean = false;
  private unsubscribe?: () => void;

  constructor(props: FXViewProps) {
    super(props);
    // 使用 fxViewId，如果没有则生成一个唯一 ID
    this.viewId =
      props.fxViewId ||
      `auto_${Date.now()}_${Math.random().toString(36).substring(2, 9)}`;
  }

  componentDidMount() {
    logger.log("FXView", `mounted with viewId: ${this.viewId}`);
    this.mounted = true;

    // 注册视图（不再传 callback，Manager 不持有 UI 引用）
    FXManager.registerView(this.viewId);

    // 自行订阅数据变更
    this.unsubscribe = FXManager.subscribe(this.viewId, () => {
      if (this.mounted) {
        this.updateComponents();
      }
    });

    // 初始同步一次当前数据
    this.updateComponents();
  }

  componentDidUpdate(_prevProps: FXViewProps) {
    logger.log("FXView", `updated: ${this.viewId}`);
    const newViewId = this.props.fxViewId || this.viewId;

    if (newViewId !== this.viewId) {
      // ID 变化时：取消旧订阅、注销旧视图、重新订阅
      logger.log("FXView", `updated changed: ${this.viewId}`);

      this.unsubscribe?.();
      FXManager.unregisterView(this.viewId);

      this.viewId = newViewId;
      FXManager.registerView(this.viewId);

      this.unsubscribe = FXManager.subscribe(this.viewId, () => {
        if (this.mounted) {
          this.updateComponents();
        }
      });

      this.updateComponents();
    }
  }

  componentWillUnmount() {
    logger.log("FXView", `unmounted: ${this.viewId}`);

    // 先标记为未挂载，防止异步回调触发 setState
    this.mounted = false;

    // 取消订阅（同步、确定性，不存在时序问题）
    this.unsubscribe?.();

    // 注销视图（会自动清理所有组件）
    FXManager.unregisterView(this.viewId);
  }

  updateComponents = () => {
    const components = FXManager.getComponents(this.viewId);
    this.setState({ components: components });
  };

  render() {
    const { children } = this.props;
    // eslint-disable-next-line @typescript-eslint/no-unused-vars
    const { fxViewId, ...restProps } = this.props;
    const { components } = this.state;
    logger.log("FXView", `rendering components: ${components.length}`);
    return (
      <View {...restProps}>
        {children}
        {components.map((item) =>
          item.visible ? (
            <React.Fragment key={item.componentId}>
              {item.component}
            </React.Fragment>
          ) : null,
        )}
      </View>
    );
  }
}

export type { FXViewProps };

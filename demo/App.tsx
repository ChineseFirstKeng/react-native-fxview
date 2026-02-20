import { StatusBar } from "expo-status-bar";
import React, { useState } from "react";
import { StyleSheet, Text, View, Button, TouchableOpacity } from "react-native";
import { FXView, FXManager } from "../index";

export default function App() {
  const [componentId, setComponentId] = useState<string>("");

  // 注入头部组件
  const injectHeader = () => {
    const controller = FXManager.add(
      <View
        style={{ backgroundColor: "#4CAF50", padding: 15, borderRadius: 8 }}
      >
        <Text style={{ color: "white", fontSize: 18, fontWeight: "bold" }}>
          动态头部组件
        </Text>
        <Text style={{ color: "white", marginTop: 5 }}>
          这是通过 FXView 动态注入的
        </Text>
      </View>,
      "headerArea",
      "navigation",
    );
    setComponentId(controller.getComponentId);
  };

  // 注入底部弹窗
  const injectBottomSheet = () => {
    FXManager.add(
      <View
        style={{
          backgroundColor: "white",
          padding: 20,
          borderRadius: 16,
          shadowColor: "#000",
          shadowOffset: { width: 0, height: 2 },
          shadowOpacity: 0.25,
          shadowRadius: 3.84,
          elevation: 5,
        }}
      >
        <Text style={{ fontSize: 16, fontWeight: "bold", marginBottom: 10 }}>
          底部弹窗
        </Text>
        <Text style={{ marginBottom: 15 }}>这是一个动态注入的底部弹窗组件</Text>
        <Button
          title="关闭弹窗"
          onPress={() => FXManager.clearCategory("modals", "bottomSheet")}
        />
      </View>,
      "bottomSheet",
      "modals",
    );
  };

  // 显示/隐藏头部组件
  const toggleHeader = () => {
    if (componentId) {
      const isVisible = FXManager.isComponentVisible(
        componentId,
        "headerArea",
        "navigation",
      );
      if (isVisible) {
        FXManager.hide(componentId, "headerArea", "navigation");
      } else {
        FXManager.show(componentId, "headerArea", "navigation");
      }
    }
  };

  // 更新头部组件
  const updateHeader = () => {
    if (componentId) {
      FXManager.update(
        componentId,
        <View
          style={{ backgroundColor: "#2196F3", padding: 15, borderRadius: 8 }}
        >
          <Text style={{ color: "white", fontSize: 18, fontWeight: "bold" }}>
            更新后的头部组件
          </Text>
          <Text style={{ color: "white", marginTop: 5 }}>
            组件内容已动态更新
          </Text>
        </View>,
        "headerArea",
        "navigation",
      );
    }
  };

  // 移除头部组件
  const removeHeader = () => {
    if (componentId) {
      FXManager.remove(componentId, "headerArea", "navigation");
      setComponentId("");
    }
  };

  // 清空所有组件
  const clearAll = () => {
    FXManager.clearAll();
    setComponentId("");
  };

  return (
    <View style={styles.container}>
      <StatusBar style="auto" />

      {/* 预埋头部容器 */}
      <View style={styles.headerContainer}>
        <Text style={styles.sectionTitle}>头部区域</Text>
        <FXView fxViewId="headerArea" style={styles.headerArea} />
      </View>

      {/* 控制按钮区域 */}
      <View style={styles.controlsContainer}>
        <Text style={styles.sectionTitle}>控制中心</Text>

        <TouchableOpacity style={styles.button} onPress={injectHeader}>
          <Text style={styles.buttonText}>注入头部组件</Text>
        </TouchableOpacity>

        <TouchableOpacity style={styles.button} onPress={injectBottomSheet}>
          <Text style={styles.buttonText}>注入底部弹窗</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.button}
          onPress={toggleHeader}
          disabled={!componentId}
        >
          <Text
            style={[styles.buttonText, !componentId && styles.disabledText]}
          >
            {componentId &&
            FXManager.isComponentVisible(
              componentId,
              "headerArea",
              "navigation",
            )
              ? "隐藏头部"
              : "显示头部"}
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.button}
          onPress={updateHeader}
          disabled={!componentId}
        >
          <Text
            style={[styles.buttonText, !componentId && styles.disabledText]}
          >
            更新头部组件
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.button}
          onPress={removeHeader}
          disabled={!componentId}
        >
          <Text
            style={[styles.buttonText, !componentId && styles.disabledText]}
          >
            移除头部组件
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.button, styles.dangerButton]}
          onPress={clearAll}
        >
          <Text style={styles.buttonText}>清空所有组件</Text>
        </TouchableOpacity>
      </View>

      {/* 预埋底部弹窗容器 */}
      <View style={styles.bottomContainer}>
        <FXView fxViewId="bottomSheet" style={styles.bottomSheet} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#f5f5f5",
  },
  headerContainer: {
    padding: 20,
    alignItems: "center",
  },
  headerArea: {
    width: "100%",
    minHeight: 80,
    alignItems: "center",
    justifyContent: "center",
  },
  controlsContainer: {
    flex: 1,
    padding: 20,
    alignItems: "center",
    justifyContent: "center",
  },
  bottomContainer: {
    position: "absolute",
    bottom: 0,
    left: 0,
    right: 0,
    padding: 20,
    alignItems: "center",
  },
  bottomSheet: {
    width: "100%",
    maxHeight: 300,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: "bold",
    marginBottom: 15,
    color: "#333",
  },
  button: {
    backgroundColor: "#4CAF50",
    paddingVertical: 12,
    paddingHorizontal: 24,
    borderRadius: 8,
    marginVertical: 8,
    minWidth: 200,
    alignItems: "center",
  },
  dangerButton: {
    backgroundColor: "#f44336",
    marginTop: 16,
  },
  buttonText: {
    color: "white",
    fontSize: 16,
    fontWeight: "600",
  },
  disabledText: {
    opacity: 0.5,
  },
});

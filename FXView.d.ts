import React, { Component } from "react";
import { ViewProps } from "react-native";
import { FXComponentItem } from "./types";
interface FXViewProps extends ViewProps {
    fxViewId?: string;
}
interface FXViewState {
    components: FXComponentItem[];
}
export default class FXView extends Component<FXViewProps, FXViewState> {
    state: FXViewState;
    private viewId;
    private mounted;
    private unsubscribe?;
    constructor(props: FXViewProps);
    componentDidMount(): void;
    componentDidUpdate(_prevProps: FXViewProps): void;
    componentWillUnmount(): void;
    updateComponents: () => void;
    render(): React.JSX.Element;
}
export type { FXViewProps };
//# sourceMappingURL=FXView.d.ts.map
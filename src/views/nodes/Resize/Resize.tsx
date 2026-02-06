import { observer } from "mobx-react";
import * as React from 'react';
import { NodeStore } from "../../../stores";
import "./Resize.scss";

interface ResizeProps {
    store: NodeStore;
}

/**
 * Resize is a draggable handle in the bottom right corner of nodes, allowing users to change node size
 */
@observer
export class Resize extends React.Component<ResizeProps> {

    private isPointerDown = false;
    private startX = 0;
    private startY = 0;
    private startWidth = 0;
    private startHeight = 0;

    //Start resizing
    onPointerDown = (e: React.PointerEvent): void => {
        e.stopPropagation();
        e.preventDefault();
        this.isPointerDown = true;

        //Starting stats
        this.startX = e.clientX;
        this.startY = e.clientY;
        this.startWidth = this.props.store.width;
        this.startHeight = this.props.store.height;

        //Mouse movements and releases
        document.removeEventListener("pointermove", this.onPointerMove);
        document.addEventListener("pointermove", this.onPointerMove);
        document.removeEventListener("pointerup", this.onPointerUp);
        document.addEventListener("pointerup", this.onPointerUp);
    }

    //Stop resizing
    onPointerUp = (e: PointerEvent): void => {
        e.stopPropagation();
        e.preventDefault();
        this.isPointerDown = false;
        document.removeEventListener("pointermove", this.onPointerMove);
        document.removeEventListener("pointerup", this.onPointerUp);
    }

    //Resize with mouse movement
    onPointerMove = (e: PointerEvent): void => {
        e.stopPropagation();
        e.preventDefault();
        if (!this.isPointerDown) return;

        const newWidth = this.startWidth + (e.clientX - this.startX);
        const newHeight = this.startHeight + (e.clientY - this.startY);
        
        //Minimum size of 100 px
        if (newWidth >= 100) {
            this.props.store.width = newWidth;
        }
        if (newHeight >= 100) {
            this.props.store.height = newHeight;
        }
    }

    render() {
        return <div className="resize" onPointerDown={this.onPointerDown} />
    }
}
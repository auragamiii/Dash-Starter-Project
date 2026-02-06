import { observer } from "mobx-react";
import * as React from 'react';
import { StaticTextNodeStore, StoreType, VideoNodeStore, ImageNodeStore, WebsiteNodeStore, CollectionStore } from "../../../stores";
import { TextNodeView, VideoNodeView, ImageNodeView, WebsiteNodeView } from "../../nodes";
import { TopBar } from "../TopBar/TopBar";
import { Resize } from "../Resize/Resize";
import { NodeMenu } from "../../buttonsandmenus/NodeMenu";
import "./../NodeView.scss";
import "./CollectionView.scss";

interface CollectionViewProps {
    store: CollectionStore;
    onDelete: () => void;
    onStartLinking: () => void;
    onNodeClick: () => void;
    getNodeTitle: (nodeId: string) => string;
    onFollowLink: (nodeId: string) => void;
    onRemoveLink: (sourceNodeId: string, targetNodeId: string) => void;
}

/**
 * Collections are nodes that contain other nodes.
 * 2 view modes: 
 * Freeform: pannable, nodes positioned anywhere
 * Grid: nodes displayed as cards in grid
 */
@observer
export class CollectionView extends React.Component<CollectionViewProps> {
    private isPointerDown: boolean | undefined;

    state = {
        editingTitle: false
    };
    
    // Enter title editing mode with a double click
    onTitleDoubleClick = (e: React.MouseEvent): void => {
        e.stopPropagation();
        this.setState({ editingTitle: true });
    }
        
    // Update title
    onTitleChange = (e: React.ChangeEvent<HTMLInputElement>): void => {
        this.props.store.title = e.target.value;
    }
    
    // Exit title editing mode with Enter key
    onTitleFinishEdit = (e: React.KeyboardEvent<HTMLInputElement>): void => {
        if (e.key === 'Enter') {
            this.setState({ editingTitle: false });
        }
    }

    //Start panning
    onPointerDown = (e: React.PointerEvent): void => {
        e.stopPropagation();
        e.preventDefault();

        // Deselect all nodes if clicking on Collection's empty area
        if (e.target === e.currentTarget) {
            this.props.store.nodes.forEach(node => node.selected = false);
        }

        this.isPointerDown = true;
        document.removeEventListener("pointermove", this.onPointerMove);
        document.addEventListener("pointermove", this.onPointerMove);
        document.removeEventListener("pointerup", this.onPointerUp);
        document.addEventListener("pointerup", this.onPointerUp);
    }

    //Stop panning
    onPointerUp = (e: PointerEvent): void => {
        e.stopPropagation();
        e.preventDefault();
        this.isPointerDown = false;
        document.removeEventListener("pointermove", this.onPointerMove);
        document.removeEventListener("pointerup", this.onPointerUp);
    }

    //Pan with mouse movement
    onPointerMove = (e: PointerEvent): void => {
        e.stopPropagation();
        e.preventDefault();
        if (!this.isPointerDown) return;

        this.props.store.panX += e.movementX;
        this.props.store.panY += e.movementY;
    }

    //Toggle between freeform and grid
    onToggleView = () => {
        if (this.props.store.viewMode === 'freeform') {
            this.props.store.viewMode = 'grid';
        } else {
            this.props.store.viewMode = 'freeform';
        }
    }

    //Render nodes in freeform mode
    renderNodes() {
        return this.props.store.nodes.map(nodeStore => {
            switch (nodeStore.type) {
                case StoreType.Text:
                    return (<TextNodeView 
                        key={nodeStore.Id} store={nodeStore as StaticTextNodeStore}
                        onDelete = {() => this.props.store.removeNode(nodeStore.Id)}
                        onStartLinking={this.props.onStartLinking}
                        onNodeClick={this.props.onNodeClick}
                        getNodeTitle={this.props.getNodeTitle}
                        onFollowLink={this.props.onFollowLink}
                        onRemoveLink={this.props.onRemoveLink}/>)
                case StoreType.Video:
                    return (<VideoNodeView 
                        key={nodeStore.Id} store={nodeStore as VideoNodeStore}
                        onDelete = {() => this.props.store.removeNode(nodeStore.Id)}
                        onStartLinking={this.props.onStartLinking}
                        onNodeClick={this.props.onNodeClick}
                        getNodeTitle={this.props.getNodeTitle}
                        onFollowLink={this.props.onFollowLink}
                        onRemoveLink={this.props.onRemoveLink}/>)
                case StoreType.Image:
                    return (<ImageNodeView 
                        key={nodeStore.Id} store={nodeStore as ImageNodeStore}
                        onDelete = {() => this.props.store.removeNode(nodeStore.Id)}
                        onStartLinking={this.props.onStartLinking}
                        onNodeClick={this.props.onNodeClick}
                        getNodeTitle={this.props.getNodeTitle}
                        onFollowLink={this.props.onFollowLink}
                        onRemoveLink={this.props.onRemoveLink}/>)
                case StoreType.Website:
                    return (<WebsiteNodeView 
                        key={nodeStore.Id} store={nodeStore as WebsiteNodeStore}
                        onDelete = {() => this.props.store.removeNode(nodeStore.Id)}
                        onStartLinking={this.props.onStartLinking}
                        onNodeClick={this.props.onNodeClick}
                        getNodeTitle={this.props.getNodeTitle}
                        onFollowLink={this.props.onFollowLink}
                        onRemoveLink={this.props.onRemoveLink}/>)    
                case StoreType.Collection:
                    return (<CollectionView 
                        key={nodeStore.Id} 
                        store={nodeStore as CollectionStore}
                        onDelete = {() => this.props.store.removeNode(nodeStore.Id)}
                        onStartLinking={this.props.onStartLinking}
                        onNodeClick={this.props.onNodeClick}
                        getNodeTitle={this.props.getNodeTitle}
                        onFollowLink={this.props.onFollowLink}
                        onRemoveLink={this.props.onRemoveLink}/>)
                default:
                    return (null);
            }
        });
    }

    /**
     * Helper method for rendering grid view - gets the name of node types as a string
     */
    getTypeName = (type: StoreType): string => {
        switch(type) {
            case StoreType.Text:
                return 'Text';
            case StoreType.Video:
                return 'Video';
            case StoreType.Image:
                return 'Image';   
            case StoreType.Website:
                return 'Website';
            case StoreType.Collection:
                return 'Collection';
            default:
                return 'Unknown';                 
        }
    }

    // Render nodes in grid form
    renderGridNodes() {
        return this.props.store.nodes.map(nodeStore => (
            <div key={nodeStore.Id} className="grid-card">
                <div className = "grid-card-type">
                    {nodeStore.type !== null && nodeStore.type !== undefined ? 
                    this.getTypeName(nodeStore.type ): 'Unknown'}</div>
                <div className = "grid-card-title">
                    {('title' in nodeStore && nodeStore.title) ? String(nodeStore.title) : 'Untitled'}
                </div>
            </div>
        ))
    }

    render() {
        let store = this.props.store;
        return (
            <div 
                className="node collectionNode" 
                style={{
                    transform: store.transform,
                    width: store.width,
                    height: store.height
                }}
                onPointerDown={(e: React.PointerEvent) => {
                    if (e.target === e.currentTarget) {
                        e.stopPropagation();
                        this.props.onNodeClick();
                        this.props.store.selected = !this.props.store.selected;
                    }
                }}
                onWheel={(e: React.WheelEvent) => { 
                    e.stopPropagation();
                    e.preventDefault();
                }}
            >
                <TopBar store={store}/>
                <div className="collection-container" onPointerDown={this.onPointerDown}>
                    {this.state.editingTitle ? (
                        <input 
                            className="title-input" 
                            value={store.title} 
                            onChange={this.onTitleChange} 
                            onKeyDown={this.onTitleFinishEdit}
                            onPointerDown={(e) => e.stopPropagation()}
                            autoFocus
                        />
                    ) : (
                        <h3 className="title" onDoubleClick={this.onTitleDoubleClick}>{store.title}</h3>
                    )}
                    {/* content area switches from freeform to grid */}
                    {store.viewMode === 'freeform' ? (
                        <div className="collection-content" style={{ transform: store.panTransform }}>
                            {this.renderNodes()}
                        </div>
                    ) : (
                        <div className="collection-grid"> {
                            this.renderGridNodes()}
                        </div>
                    )}
            </div>
            <Resize store={store} />
            <NodeMenu 
                store={store} 
                onDelete={this.props.onDelete}
                onStartLinking={this.props.onStartLinking}
                getNodeTitle={this.props.getNodeTitle}
                onFollowLink={this.props.onFollowLink}
                onToggleView={this.onToggleView}
                viewMode={store.viewMode}
                onRemoveLink={this.props.onRemoveLink}
                />
        </div>
        );
    }
}
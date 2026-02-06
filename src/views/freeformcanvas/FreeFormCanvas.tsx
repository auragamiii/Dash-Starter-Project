import { observer } from "mobx-react";
import * as React from 'react';
import { NodeCollectionStore, StaticTextNodeStore, StoreType, VideoNodeStore, ImageNodeStore, WebsiteNodeStore, CollectionStore, NodeStore} from "../../stores";
import { TextNodeView, VideoNodeView, ImageNodeView, WebsiteNodeView, CollectionView } from "../nodes";
import "./FreeFormCanvas.scss";

interface FreeFormProps {
    store: NodeCollectionStore
}

/**
 * FreeFormCanvas is the main, infinite canvas of the program.
 * Handles panning, node links, and rendering the node types.
 */
@observer
export class FreeFormCanvas extends React.Component<FreeFormProps> {

    private isPointerDown: boolean | undefined;
    private inLinkingMode: boolean = false;
    private linkingNodeId: string | null = null;

    //Start panning
    onPointerDown = (e: React.PointerEvent): void => {
        e.stopPropagation();
        e.preventDefault();

        // Deselect all nodes if clicking on the canvas itself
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

        this.props.store.x += e.movementX;
        this.props.store.y += e.movementY;
    }

    /**
     * Start linking mode
     * @param nodeId : Specific node to be linked
     */
    startLinking = (nodeId: string) => {
        this.inLinkingMode = true;
        this.linkingNodeId = nodeId;
    }
    
    /**
     * If in linking mode, link a node when it is clicked
     * @param clickedNodeId : Specific node to be linked
     */
    handleNodeClick = (clickedNodeId: string) => {
        if (this.inLinkingMode && this.linkingNodeId) {
            const startNode = this.locateNode(this.props.store.nodes, this.linkingNodeId);
            const targetNode = this.locateNode(this.props.store.nodes, clickedNodeId);

            //Bidirectional link
            if (startNode && targetNode && startNode.Id !== targetNode.Id) {
                if (!startNode.links.includes(targetNode.Id)) {
                    startNode.links.push(targetNode.Id);
                }
                if (!targetNode.links.includes(startNode.Id)) {
                    targetNode.links.push(startNode.Id);
                }
            }
            //Exit linking mode
            this.inLinkingMode = false;
            this.linkingNodeId = null;
        }
    }
    
    //Get the title of a node by its ID
    getNodeTitle = (nodeId: string): string => {
        const node = this.locateNode(this.props.store.nodes, nodeId);
        if (node && 'title' in node && node.title) {
            return node.title as string; //cast to string since title can be undefined
        }
        return "Untitled";
    }

    //Recursively search for a node by ID, including within collections
    locateNode = (nodes: NodeStore[], nodeId: string): NodeStore | null => {
        for (let node of nodes) {
            //BASE CASE: If node is found, return the node
            if (node.Id === nodeId) {
                return node;
            }
            //Search in Collections
            if (node.type === StoreType.Collection) {
                let foundNode = this.locateNode((node as CollectionStore).nodes, nodeId);
                if (foundNode) {
                    return foundNode;
                }
            }
        }
        return null;
    }

    /**
     * Pan the canvas to center a linked node
     */
    followLink = (nodeId: string) => {
        const node = this.locateNode(this.props.store.nodes, nodeId);
        if (!node) return;

        const centerX = window.innerWidth / 2;
        const centerY = window.innerHeight / 2;

        // adjust canvas position so that the node is centered
        this.props.store.x = centerX - (node.x + node.width / 2);
        this.props.store.y = centerY - (node.y + node.height / 2);
    }    

    //Remove a bidirectional link
    removeLink = (sourceNodeId: string, targetNodeId: string) => {
        const sourceNode = this.locateNode(this.props.store.nodes, sourceNodeId);
        const targetNode = this.locateNode(this.props.store.nodes, targetNodeId);
    
        if (sourceNode) {
            sourceNode.links = sourceNode.links.filter(id => id !== targetNodeId);
        }
        if (targetNode) {
            targetNode.links = targetNode.links.filter(id => id !== sourceNodeId);
        }
    }

    render() {
        const store = this.props.store;

        return (
            <div className="freeformcanvas-container" onPointerDown={this.onPointerDown}>
                <div className="freeformcanvas" style={{ transform: store.transform }}>
                    {   
                        // Maps each item in the store to be rendered in the canvas based on the node type
                        store.nodes.map(nodeStore => {
                            switch (nodeStore.type) {
                                case StoreType.Text:
                                    return (<TextNodeView 
                                        key={nodeStore.Id} 
                                        store={nodeStore as StaticTextNodeStore}
                                        onDelete = {() => store.removeNode(nodeStore.Id)}
                                        onStartLinking={() => this.startLinking(nodeStore.Id)}
                                        onNodeClick={() => this.handleNodeClick(nodeStore.Id)}
                                        getNodeTitle={this.getNodeTitle}
                                        onFollowLink={this.followLink} 
                                        onRemoveLink={this.removeLink} />)

                                case StoreType.Video:
                                    return (<VideoNodeView 
                                        key={nodeStore.Id} 
                                        store={nodeStore as VideoNodeStore}
                                        onDelete = {() => store.removeNode(nodeStore.Id)}
                                        onStartLinking={() => this.startLinking(nodeStore.Id)}
                                        onNodeClick={() => this.handleNodeClick(nodeStore.Id)}
                                        getNodeTitle={this.getNodeTitle}
                                        onFollowLink={this.followLink}
                                        onRemoveLink={this.removeLink} />)
                                case StoreType.Image:
                                    return (<ImageNodeView 
                                        key={nodeStore.Id} store={nodeStore as ImageNodeStore}
                                        onDelete = {() => store.removeNode(nodeStore.Id)}
                                        onStartLinking={() => this.startLinking(nodeStore.Id)}
                                        onNodeClick={() => this.handleNodeClick(nodeStore.Id)}
                                        getNodeTitle={this.getNodeTitle}
                                        onFollowLink={this.followLink}
                                        onRemoveLink={this.removeLink} />)
                                case StoreType.Website:
                                    return (<WebsiteNodeView 
                                        key={nodeStore.Id} store={nodeStore as WebsiteNodeStore}
                                        onDelete = {() => store.removeNode(nodeStore.Id)}
                                        onStartLinking={() => this.startLinking(nodeStore.Id)}
                                        onNodeClick={() => this.handleNodeClick(nodeStore.Id)}
                                        getNodeTitle={this.getNodeTitle}
                                        onFollowLink={this.followLink}
                                        onRemoveLink={this.removeLink} />)    
                                case StoreType.Collection:
                                    return (<CollectionView 
                                        key={nodeStore.Id} store={nodeStore as CollectionStore}
                                        onDelete = {() => store.removeNode(nodeStore.Id)}
                                        onStartLinking={() => this.startLinking(nodeStore.Id)}
                                        onNodeClick={() => this.handleNodeClick(nodeStore.Id)}
                                        getNodeTitle={this.getNodeTitle}
                                        onFollowLink={this.followLink}
                                        onRemoveLink={this.removeLink} />)
                                default:
                                    return (null);
                            }
                        })
                    }
                </div>
            </div>
        );
    }
}

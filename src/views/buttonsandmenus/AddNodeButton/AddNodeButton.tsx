import { observer } from "mobx-react";
import * as React from 'react';
import { NodeCollectionStore, StaticTextNodeStore, StoreType, VideoNodeStore, ImageNodeStore, WebsiteNodeStore, CollectionStore, NodeStore } from "../../../stores";
import "./AddNodeButton.scss";

interface AddNodeButtonProps {
    store: NodeCollectionStore;
}

interface AddNodeButtonState {
    showMenu: boolean;
}

/**
 * AddNodeButton is a fixed button in the bottom left corner that toggles a menu with options for node type.
 * New nodes spawn in the center of the viewport, whether the freeform canvas or within a Collection.
 */
@observer
export class AddNodeButton extends React.Component<AddNodeButtonProps, AddNodeButtonState> {
    
    state: AddNodeButtonState = {
        showMenu: false 
    };

    /**
     * Toggles menu visibility
     */
    toggleMenu = () => {
        this.setState({ showMenu: !this.state.showMenu });
    }
    
    /**
     * Create and add a new node of specified type
     * @param nodeType : the type of node to be added
     */
    onAddNode = (nodeType: StoreType) => {
        //Determine where the node will spawn
        const selectedCollection = this.findSelectedCollection(this.props.store.nodes);

        let centerX, centerY;

        if (selectedCollection) {
            //For collections, spawn in center of visible area
            centerX = (selectedCollection.width / 2) - selectedCollection.panX;
            centerY = (selectedCollection.height / 2) - selectedCollection.panY;
        } else {
            //For collections, spawn in center of viewport
            const canvasX = this.props.store.x;
            const canvasY = this.props.store.y;
            centerX = (window.innerWidth / 2) - canvasX;
            centerY = (window.innerHeight / 2) - canvasY;
        }

        let newNode;
        switch (nodeType) {
            case StoreType.Text:
                newNode = new StaticTextNodeStore({
                    type: StoreType.Text,
                    x: centerX - 150,  // Center horizontally (minus half node width)
                    y: centerY - 150, // Center vertically (minus half node height)
                    title: "New Text Node",
                    text: "" });
                break;
            case StoreType.Video:
                newNode = new VideoNodeStore({ 
                    type: StoreType.Video, 
                    x: centerX - 150,
                    y: centerY - 150, 
                    title: "Video Node Title", 
                    url: "https://www.youtube.com/embed/fnP-m2KRxi0"});
                break;
            case StoreType.Image:
                newNode = new ImageNodeStore({
                    type: StoreType.Image,
                    x: centerX - 150, 
                    y: centerY - 150, 
                    title: "New Image Node",
                    url: "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTs-Hi7oVSwwnMRudBFTXCfsRXeCaCkTe0EPw&s"});
                break;  
            case StoreType.Website:
                newNode = new WebsiteNodeStore({
                    type: StoreType.Website,
                    x: centerX - 150, 
                    y: centerY - 150, 
                    title: "New Website Node",
                    url: "https://www.wikipedia.org" });
                break;  
            case StoreType.Collection:
                newNode = new CollectionStore({
                    type: StoreType.Collection,
                    x: centerX - 150, 
                    y: centerY - 150, 
                    title: "New Collection Node"});
                break;    
            default:
                return;
        }

        //Add node to selected Collection or to main canvas
        if (selectedCollection) {
            selectedCollection.addNodes([newNode]);
        } else {
            this.props.store.addNodes([newNode]);
        }

        //Closes menu
        this.setState({ showMenu: false });
    }

    /**
     * Recursively searches for a selected Collection - accounts for nested Collections.
     */
    findSelectedCollection = (nodes: NodeStore[]): CollectionStore | null => {
        for (let node of nodes) {
            //BASE CASE: if node is a selected Collection, return.
            if (node.type === StoreType.Collection && node.selected) {
                return node as CollectionStore;
            }

            //Search inside collections recursively
            if (node.type === StoreType.Collection) {
                const found = this.findSelectedCollection((node as CollectionStore).nodes);
                if (found) {
                    return found;
                }
            }
        }
        return null;
    }

    render() {
        return (
            <>
                <button className="add-node-button" onClick={this.toggleMenu}>
                    +
                </button>
                {this.state.showMenu && (
                    <div className="add-node-menu">
                        <button onClick={() => this.onAddNode(StoreType.Text)}>Add Text Node</button>
                        <button onClick={() => this.onAddNode(StoreType.Video)}>Add Video Node</button>
                        <button onClick={() => this.onAddNode(StoreType.Image)}>Add Image Node</button>
                        <button onClick={() => this.onAddNode(StoreType.Website)}>Add Website Node</button>
                        <button onClick={() => this.onAddNode(StoreType.Collection)}>Add Collection Node</button>
                    </div>
                )} 
            </>
        );
    }
}
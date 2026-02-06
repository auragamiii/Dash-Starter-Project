import { observer } from "mobx-react";
import * as React from 'react';
import { NodeStore } from "../../../stores";
import "./NodeMenu.scss";

interface NodeMenuProps {
    store: NodeStore;
    onDelete: () => void;
    onStartLinking?: () => void;
    getNodeTitle?: (nodeId: string) => string;
    onFollowLink?: (nodeId: string) => void;
    onToggleView?: () => void;
    viewMode?: 'freeform' | 'grid';
    onUpload?: () => void;
    onEditUrl?: () => void;
    onRemoveLink?: (sourceNodeId: string, targetNodeId: string) => void;
}

interface NodeMenuState {
    showLinks: boolean;
}    

/**
 * NodeMenu is a menu that appears below active nodes, with action buttons including:
 * delete (x), view toggle for Collections (#), upload for media nodes (^), and links (numbers).
 * Clicking the link button opens a menu of linked nodes.
 */
@observer
export class NodeMenu extends React.Component<NodeMenuProps, NodeMenuState> {

    state: NodeMenuState = {
        showLinks: false
    };

    /**
     * Toggle visibility of link menu
     */
    toggleLinks = () => {
        this.setState({ showLinks: !this.state.showLinks });
    }

    /**
     * Remove a link bidirectionally
     * @param linkId : The node to remove a link from
     */
    removeLink = (linkId: string) => {
        //Remove link from this node
        this.props.store.links = this.props.store.links.filter(id => id !== linkId);

        //Remove link from other node
        if(this.props.onRemoveLink) {
            this.props.onRemoveLink(this.props.store.Id, linkId);
        }
    }

    render() {
        //Menu only visible if selected
        if (!this.props.store.selected) {
            return null;
        }

        return (
            <>  {/* NodeMenu */}
                <div className="node-menu" onPointerDown={(e: React.PointerEvent) => {
                    e.stopPropagation();
                }}>
                    <button onClick={this.props.onDelete}>x</button>
                    {this.props.onToggleView && (
                        <button onClick={this.props.onToggleView}>#</button>
                    )}
                    {this.props.onUpload && (
                        <button onClick={this.props.onUpload}>↑</button>
                    )}
                    {this.props.onEditUrl && (
                        <button onClick={this.props.onEditUrl}>↑</button>
                    )}
                    <button className="link-button" onClick={this.toggleLinks}>
                        {this.props.store.links.length}
                    </button>
                </div>    

                {/* Link Menu */}       
                {this.state.showLinks && (
                    <div className="node-link-menu" onPointerDown={(e: React.PointerEvent) => {
                        e.stopPropagation();
                    }}>
                        {this.props.store.links.map((linkId: string) => (
                            <div key={linkId} className="link-item">
                            <button 
                                className="link-name-button"
                                onClick={() => {
                                    this.props.onFollowLink && this.props.onFollowLink(linkId)
                                }}
                            >        
                                {this.props.getNodeTitle ? this.props.getNodeTitle(linkId) : linkId}
                            </button>
                            <button 
                                className="link-delete-button"
                                onClick={() => this.removeLink(linkId)}
                            >x</button>
                        </div>
                    ))}
                    <button onClick={this.props.onStartLinking}>+ Link</button>    
                </div>
                )}    
            </>
        );
    }
}    
import { observer } from "mobx-react";
import * as React from 'react';
import { WebsiteNodeStore } from "../../../stores";
import "./../NodeView.scss";
import { TopBar } from "./../TopBar";
import {Resize} from "../Resize/Resize";
import {NodeMenu} from "../../buttonsandmenus/NodeMenu";
import "./WebsiteNodeView.scss";

interface WebsiteNodeProps {
    store: WebsiteNodeStore;
    onDelete: () => void;
    onStartLinking: () => void;
    onNodeClick: () => void;
    getNodeTitle: (nodeId: string) => string;
    onFollowLink: (nodeId: string) => void;
    onEditUrl?: () => void;
    onRemoveLink: (sourceNodeId: string, targetNodeId: string) => void;
}

/**
 * WebsiteNodes display an embedded website of the user's choice with HTML iframes
 */
@observer
export class WebsiteNodeView extends React.Component<WebsiteNodeProps> {

    state = {
        editingTitle: false,
        editingUrl: false
    };

    //Enter title editing mode with double click
    onTitleDoubleClick = (e: React.MouseEvent): void => {
        e.stopPropagation();
        this.setState({ editingTitle: true });
    }
    
    //Updates title
    onTitleChange = (e: React.ChangeEvent<HTMLInputElement>): void => {
        this.props.store.title = e.target.value;
    }

    //Exit title editing mode with Enter key
    onTitleFinishEdit = (e: React.KeyboardEvent<HTMLInputElement>): void => {
        if (e.key === 'Enter') {
            this.setState({ editingTitle: false });
        }
    }   
    
    //Node clicks for selection and linking
    onNodeClick = (e: React.MouseEvent): void => {
        e.stopPropagation();
        this.props.onNodeClick();
        this.props.store.selected = !this.props.store.selected;
    }

    //Trigger URL input when upload button is clicked
    onToggleUrlEdit = () => {
        this.setState({ editingUrl: !this.state.editingUrl });
    }

    //Update URL
    onUrlChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        this.props.store.url = e.target.value;
    }

    //Exit URL editing mode with Enter key
    onUrlFinishEdit = (e: React.KeyboardEvent<HTMLInputElement>) => {
        if (e.key === 'Enter') {
            this.setState({editingUrl: false});
        }
    }

    render() {
        let store = this.props.store;
        return (
            <div 
                className="node websiteNode" 
                style={{ 
                    transform: store.transform,
                    width: store.width,
                    height: store.height
                }} 
                onPointerDown={this.onNodeClick} 
                onWheel ={(e: React.WheelEvent) => {
                    e.stopPropagation();
                    e.preventDefault();
                }}
            >
                <TopBar store={store}/>
                <div className="scroll-box">
                    <div className="content">
                        {this.state.editingTitle ? (
                            <input 
                                className="title-input" 
                                value={store.title}
                                onChange={this.onTitleChange}
                                onKeyDown={this.onTitleFinishEdit}
                                autoFocus
                            />
                        ) : (
                            <h3 className="title" onDoubleClick={this.onTitleDoubleClick}>{store.title}</h3>
                        )}
                        {this.state.editingUrl && (
                            <input
                                className="url-input"
                                value={store.url}
                                onChange={this.onUrlChange}
                                onKeyDown={this.onUrlFinishEdit}
                                placeholder="Enter URL"
                                autoFocus
                            />
                        )}
                        {/* embedded with iframe */}
                        {store.url && (
                            <iframe
                                src={store.url}
                                className="website-iframe"
                                title="Website Node"
                            />
                        )}
                    </div>
                </div>
                <Resize store={store} />
                <NodeMenu 
                    store={store} 
                    onDelete={this.props.onDelete}
                    onStartLinking={this.props.onStartLinking}
                    getNodeTitle={this.props.getNodeTitle}
                    onFollowLink={this.props.onFollowLink}
                    onEditUrl={this.onToggleUrlEdit}
                    onRemoveLink={this.props.onRemoveLink}
                    />
            </div>
        );
    }
}
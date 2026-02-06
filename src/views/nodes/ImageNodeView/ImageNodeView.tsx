import { observer } from "mobx-react";
import * as React from 'react';
import { ImageNodeStore } from "../../../stores";
import "./../NodeView.scss";
import { TopBar } from "./../TopBar";
import {Resize} from "../Resize/Resize";
import {NodeMenu} from "../../buttonsandmenus/NodeMenu";
import "./ImageNodeView.scss";

interface ImageNodeProps {
    store: ImageNodeStore;
    onDelete: () => void;
    onStartLinking: () => void;
    onNodeClick: () => void;
    getNodeTitle: (nodeId: string) => string;
    onFollowLink: (nodeId: string) => void;
    onUpload?: () => void;
    onRemoveLink: (sourceNodeId: string, targetNodeId: string) => void;
}

/**
 * ImageNodes display an image uploaded by the user.
 */
@observer
export class ImageNodeView extends React.Component<ImageNodeProps> {

    state = {
        editingTitle: false
    };

    //Enter title editing mode with double click
    onTitleDoubleClick = (e: React.MouseEvent): void => {
        e.stopPropagation();
        this.setState({ editingTitle: true });
    }
    
    //Update title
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

    //File selection
    onFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (file) {
            //Create local URL for uploaded file
            const url = URL.createObjectURL(file);
            this.props.store.url = url;
        }
    }

    //Trigger file input when upload button is clicked
    triggerFileUpload = () => {
        const fileInput = document.getElementById(`image-upload-${this.props.store.Id}`) as HTMLInputElement;
        fileInput?.click();
    }

    render() {
        let store = this.props.store;
        return (
            <div 
                className="node imageNode" 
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
                        {/* Display image */}
                        <img src={store.url} alt="Image" />
                    </div>
                </div>
                <Resize store={store} />
                {/* Image upload */}
                <input
                    id={`image-upload-${store.Id}`}
                    type="file"
                    accept="image/*"
                    style={{ display: 'none'}}
                    onChange={this.onFileUpload}
                />
                <NodeMenu 
                    store={store} 
                    onDelete={this.props.onDelete}
                    onStartLinking={this.props.onStartLinking}
                    getNodeTitle={this.props.getNodeTitle}
                    onFollowLink={this.props.onFollowLink}
                    onUpload={this.triggerFileUpload}
                    onRemoveLink={this.props.onRemoveLink}
                    />
            </div>
        );
    }
}
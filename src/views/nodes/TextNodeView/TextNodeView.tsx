import { observer } from "mobx-react";
import * as React from 'react';
import { StaticTextNodeStore } from "../../../stores";
import { TopBar } from "../TopBar";
import {Resize} from "../Resize/Resize";
import {NodeMenu} from "../../buttonsandmenus/NodeMenu";
import Quill from 'quill';
import 'quill/dist/quill.snow.css';
import "./../NodeView.scss";
import "./TextNodeView.scss";

interface TextNodeProps {
    store: StaticTextNodeStore;
    onDelete: () => void;
    onStartLinking: () => void;
    onNodeClick: () => void;
    getNodeTitle: (nodeId: string) => string;
    onFollowLink: (nodeId: string) => void;
    onRemoveLink: (sourceNodeId: string, targetNodeId: string) => void;
}

/**
 * TextNodes display editable text with Quill
 */
@observer
export class TextNodeView extends React.Component<TextNodeProps> {

    private quillRef = React.createRef<HTMLDivElement>();
    private quill: Quill | null = null;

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

    //Quill functionality
    componentDidMount() {
        if (this.quillRef.current) {
            //Create quill editor instance
            this.quill = new Quill(this.quillRef.current, {
                theme: 'snow'
            });

            //Load existing text
            this.quill.root.innerHTML = this.props.store.text;

            //Save changes while typing
            this.quill.on('text-change', () => {
                if (this.quill){
                    this.props.store.text = this.quill?.root.innerHTML;
                }
            })
        }
    }
    componentWillUnmount() {
        this.quill = null;
    }

    render() {
        let store = this.props.store;

        return (
            <div 
                className="node textNode" 
                style={{ 
                    transform: store.transform,
                    width: store.width,
                    height: store.height
                }} 
                onPointerDown={this.onNodeClick} 
                onWheel={(e: React.WheelEvent) => {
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
                        <div ref={this.quillRef}></div>
                    </div>
                </div>
                <Resize store={store} />
                <NodeMenu 
                    store={store} 
                    onDelete={this.props.onDelete}
                    onStartLinking={this.props.onStartLinking}
                    getNodeTitle={this.props.getNodeTitle}
                    onFollowLink={this.props.onFollowLink}
                    onRemoveLink={this.props.onRemoveLink}
                    />
            </div>
        );
    }
}

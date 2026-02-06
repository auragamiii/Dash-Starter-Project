import React from 'react';
import './App.scss';
import { NodeCollectionStore, NodeStore, StaticTextNodeStore, StoreType, VideoNodeStore, ImageNodeStore, WebsiteNodeStore } from './stores';
import { FreeFormCanvas } from './views/freeformcanvas/FreeFormCanvas';
import { AddNodeButton } from './views/buttonsandmenus/AddNodeButton';

const mainNodeCollection = new NodeCollectionStore();

export class App extends React.Component {
    render() {
        return (
            <div className="App">
              <FreeFormCanvas store={mainNodeCollection} /> 
              <AddNodeButton store={mainNodeCollection} />
            </div>
        );
    }
}

export default App;
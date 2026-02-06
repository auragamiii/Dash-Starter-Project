import { computed, observable, action } from "mobx";
import { NodeStore } from "./NodeStore";

/**
 * NodeCollectionStore is the base class for containers that hold multiple nodes.
 * Used by FreeFormCanvas and CollectionStore.
 * Extends NodeStore.
 */
export class NodeCollectionStore extends NodeStore {

    @observable
    public nodes: NodeStore[] = new Array<NodeStore>(); //array of nodes in the container

    /**
     * For positioning the container on the canvas (used for Collections)
     */
    @computed
    public get transform(): string {
        return "translate(" + this.x + "px," + this.y + "px)"; 
    }
    
    /**
     * For adding one or more nodes to the container
     * @param stores : nodes to add
     */
    @action
    public addNodes(stores: NodeStore[]): void {
        this.nodes.push(...stores); // This is equivalent to: stores.forEach(store => this.nodes.push(store));
    }

    /**
     * Remove a node from the container
     * @param nodeId : ID to identify the node to remove
     */
    @action
    public removeNode(nodeId: string): void {
        this.nodes = this.nodes.filter(node => node.Id !== nodeId);
    }
}
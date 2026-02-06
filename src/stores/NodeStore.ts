import { computed, observable } from "mobx";
import { Utils } from "../Utils";

/**
 * Enum StoreType defines all the types of nodes in the program
 */
export enum StoreType {
    Text, 
    Video,
    Image,
    Website,
    Collection
}

/**
 * NodeStore is the base class for all nodes. Defines common properties like position, size, 
 * links, and selected state.
 */
export class NodeStore {

    public Id: string = Utils.GenerateGuid(); //unique identifier for each node

    public type: StoreType | null = null; //node type

    //position on canvas
    @observable
    public x: number = 0;

    @observable
    public y: number = 0;

    //size
    @observable
    public width: number = 300;

    @observable
    public height: number = 300;

    //if the node is selected (for pop-up menu functionality)
    @observable
    public selected: boolean = false; 

    //array of node IDs this node is linked to
    @observable
    public links: string[] = [];

    /**
     * Transform for positioning node on canvas.
     */
    @computed
    public get transform(): string {
        return "translate(" + this.x + "px, " + this.y + "px)";
    }
}
import { computed, observable } from "mobx";
import { NodeCollectionStore } from "./NodeCollectionStore";

/**
 * Collections are nodes that can contain other nodes.
 * Extends NodeCollectionStore.
 */
export class CollectionStore extends NodeCollectionStore {

    constructor(initializer: Partial<CollectionStore>) {
        super();
        this.viewMode = 'freeform'; //by default, Collections are freeform
        Object.assign(this, initializer);
    }

    @observable
    public title: string = "";

    //panX and panY allow for internal panning
    @observable
    public panX: number = 0;
    
    @observable
    public panY: number = 0;

    //2 viewmodes: freeform and grid
    @observable
    public viewMode: 'freeform' | 'grid'

    //transform for internal panning
    @computed
    public get panTransform(): string {
        return "translate(" + this.panX + "px," + this.panY + "px)";
    }
}
// Node-only rendering tests. Select the same budgets as a four-core phone.
globalThis.matchMedia=()=>({matches:true})
Object.defineProperty(navigator,'hardwareConcurrency',{value:4})

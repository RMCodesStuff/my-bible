// The few Firebase calls the app needs, bundled into fb.js so the site has no outside script to load.
import{initializeApp}from'firebase/app';
import{getAuth,onAuthStateChanged,signOut}from'firebase/auth';
import{getFirestore,collection,doc,onSnapshot,writeBatch,terminate}from'firebase/firestore';
export function make(config,setup,signIn){
  const app=initializeApp(config),auth=getAuth(app),db=getFirestore(app);setup?.(auth,db);
  const base=uid=>collection(db,'users',uid,'items');
  return{
    onUser:f=>onAuthStateChanged(auth,u=>f(u&&{uid:u.uid,email:u.email||''})),
    signIn:()=>signIn(auth),signOut:()=>signOut(auth),
    // f(docs, live): docs is {id: data}; live is false while the answer comes from memory with no connection
    watch:(uid,f,fail)=>onSnapshot(base(uid),{includeMetadataChanges:true},q=>{const o={};q.forEach(d=>{o[d.id]=d.data()});f(o,!q.metadata.fromCache)},fail),
    async write(uid,docs){const all=Object.entries(docs);for(let i=0;i<all.length;i+=400){const b=writeBatch(db);for(const[id,v]of all.slice(i,i+400))b.set(doc(base(uid),id),v,{merge:true});await b.commit()}},
    stop:()=>terminate(db)};
}

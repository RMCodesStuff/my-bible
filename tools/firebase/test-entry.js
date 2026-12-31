// Same calls against the local emulators, with a made-up Google account in place of the popup.
import{GoogleAuthProvider,signInWithCredential,connectAuthEmulator}from'firebase/auth';
import{connectFirestoreEmulator}from'firebase/firestore';
import{make}from'./core.js';
export const connect=config=>make(config,(a,d)=>{connectAuthEmulator(a,'http://127.0.0.1:9099',{disableWarnings:true});connectFirestoreEmulator(d,'127.0.0.1',8088)},auth=>signInWithCredential(auth,GoogleAuthProvider.credential(JSON.stringify({sub:localStorage.who||'one',email:(localStorage.who||'one')+'@example.com',email_verified:true}))));

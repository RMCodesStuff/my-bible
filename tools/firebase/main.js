import{GoogleAuthProvider,signInWithPopup}from'firebase/auth';
import{make}from'./core.js';
export const connect=config=>make(config,null,auth=>signInWithPopup(auth,new GoogleAuthProvider()));

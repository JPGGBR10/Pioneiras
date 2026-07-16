'use strict';
import{uid,hashPassword}from'./utils.js';
const NS='pio4_';
const _c=new Map();
export const DB={
  get(k){if(_c.has(k))return _c.get(k);try{const v=JSON.parse(localStorage.getItem(NS+k)||'null');_c.set(k,v);return v}catch{return null}},
  set(k,v){try{localStorage.setItem(NS+k,JSON.stringify(v));_c.set(k,v)}catch(e){console.error('[DB]',k,e)}},
  inv(k){_c.delete(k)},
  getUsers(){return this.get('users')??[]},
  getDiscs(){return this.get('discoveries')??[]},
  getSugs(){return this.get('suggestions')??[]},
  getFavs(){return this.get('favorites')??[]},
  getSess(){return this.get('session')??null},
  setUsers(v){this.set('users',v)},
  setDiscs(v){this.set('discoveries',v)},
  setSugs(v){this.set('suggestions',v)},
  setFavs(v){this.set('favorites',v)},
  setSess(v){this.set('session',v)},
  init(){
    ['users','discoveries','suggestions','favorites'].forEach(k=>{if(!this.get(k))this.set(k,[])});
    if(!this.get('session'))this.set('session',null);
    this._seedAdmin();this._seedDiscs();
  },
  _seedAdmin(){
    const u=this.getUsers();
    if(u.find(x=>x.email==='admin@pioneiras.com'))return;
    u.push({id:uid(),fname:'Admin',lname:'Pioneiras',email:'admin@pioneiras.com',hash:hashPassword('Admin@2025'),role:'admin',created:Date.now()});
    this.setUsers(u);
  },
  _seedDiscs(){
    if(this.getDiscs().length>0)return;
    if(typeof window.SEED==='undefined')return;
    this.setDiscs(window.SEED.map(p=>({...p,id:uid(),status:'published',created:Date.now(),by:'system'})));
  }
};
export default DB;

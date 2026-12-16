"use client";
export default function ConfirmButton({children,confirm,className,name,value}:{children:React.ReactNode,confirm:string,className?:string,name?:string,value?:string}){
  return <button type="submit" name={name} value={value} className={className} onClick={(e)=>{ if(!window.confirm(confirm)) e.preventDefault(); }}>{children}</button>;
}

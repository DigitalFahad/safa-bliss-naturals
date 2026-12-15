import React from "react";
import {createRoot} from "react-dom/client";
import Storefront from "./storefront/App.jsx";
class StoreBoundary extends React.Component {
 constructor(props){super(props);this.state={failed:false};}
 static getDerivedStateFromError(){return {failed:true};}
 componentDidCatch(error){console.error("Storefront render error",error);}
 render(){return this.state.failed?<main style={{padding:"40px",fontFamily:"system-ui",maxWidth:600,margin:"auto"}}><h1>Safa Bliss Naturals</h1><p>We couldn't load the storefront. Please refresh or contact us to place your order.</p><p><a href="https://wa.me/923350352169">Order via WhatsApp: +92 335 0352169</a></p><button onClick={()=>location.reload()}>Reload website</button></main>:this.props.children;}
}
createRoot(document.getElementById("root")).render(<StoreBoundary><Storefront/></StoreBoundary>);

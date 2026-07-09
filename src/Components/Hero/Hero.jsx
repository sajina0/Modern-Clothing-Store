import React from "react";
import "./Hero.css";
import Saree_icon from "../Assets/blacksaree.jpg";
import arrow_icon from "../Assets/right-arrow.png";

const Hero = () => {
  return (
       <div className="hero">

      {/* LEFT: Image */}
      <div className="hero-left">
        <img src={Saree_icon} alt="Saree" />
      </div>

      {/* RIGHT: Text */}
      <div className="hero-right">
        <h3>New Arrivals</h3>
        <h2>Elegance for the Modern Woman</h2>
        <p>
          Discover our curated collection of artisanal sarees and
          contemporary kurtas designed for the woman who values
          tradition and modern sophistication.
        </p>
        <button className="hero-latest-button">
          Latest Collection
          <img src={arrow_icon} alt="" />
        </button>
      </div>

    </div>
  );
};

export default Hero;
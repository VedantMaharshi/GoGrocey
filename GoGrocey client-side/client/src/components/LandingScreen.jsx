import React from "react";

const LandingScreen = () => {
  return (
    <div className="relative w-full h-screen overflow-hidden">

      {/* Video */}
      <video
        autoPlay
        muted
        loop
        playsInline
        className="w-full h-full object-cover"
      >
        <source src="/videos/introo.mp4" type="video/mp4" />
      </video>

    </div>
  );
};

export default LandingScreen;
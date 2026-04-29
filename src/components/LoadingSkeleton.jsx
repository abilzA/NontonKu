function LoadingSkeleton() {
  const skeletonStyle = {
    wrapper: {
      padding: "20px"
    },
    header: {
      height: "70px",
      background: "linear-gradient(90deg, #1a1a1a 25%, #2a2a2a 50%, #1a1a1a 75%)",
      backgroundSize: "200% 100%",
      animation: "shimmer 1.5s infinite",
      borderRadius: "8px",
      marginBottom: "20px"
    },
    hero: {
      height: "400px",
      background: "linear-gradient(90deg, #1a1a1a 25%, #2a2a2a 50%, #1a1a1a 75%)",
      backgroundSize: "200% 100%",
      animation: "shimmer 1.5s infinite",
      borderRadius: "12px",
      marginBottom: "40px"
    },
    sectionTitle: {
      height: "30px",
      width: "200px",
      background: "linear-gradient(90deg, #1a1a1a 25%, #2a2a2a 50%, #1a1a1a 75%)",
      backgroundSize: "200% 100%",
      animation: "shimmer 1.5s infinite",
      borderRadius: "4px",
      marginBottom: "20px"
    },
    cards: {
      display: "flex",
      gap: "20px",
      overflowX: "auto"
    },
    card: {
      minWidth: "200px",
      width: "200px"
    },
    cardImage: {
      height: "280px",
      background: "linear-gradient(90deg, #1a1a1a 25%, #2a2a2a 50%, #1a1a1a 75%)",
      backgroundSize: "200% 100%",
      animation: "shimmer 1.5s infinite",
      borderRadius: "8px",
      marginBottom: "10px"
    },
    cardText: {
      height: "16px",
      background: "linear-gradient(90deg, #1a1a1a 25%, #2a2a2a 50%, #1a1a1a 75%)",
      backgroundSize: "200% 100%",
      animation: "shimmer 1.5s infinite",
      borderRadius: "4px",
      marginBottom: "8px"
    },
    cardTextSmall: {
      height: "12px",
      width: "60%",
      background: "linear-gradient(90deg, #1a1a1a 25%, #2a2a2a 50%, #1a1a1a 75%)",
      backgroundSize: "200% 100%",
      animation: "shimmer 1.5s infinite",
      borderRadius: "4px"
    }
  };

  return (
    <div style={skeletonStyle.wrapper}>
      <style>
        {`
          @keyframes shimmer {
            0% { background-position: -200% 0; }
            100% { background-position: 200% 0; }
          }
        `}
      </style>
      <div style={skeletonStyle.header}></div>
      <div style={skeletonStyle.hero}></div>
      <div style={skeletonStyle.sectionTitle}></div>
      <div style={skeletonStyle.cards}>
        {[1, 2, 3, 4, 5].map(i => (
          <div key={i} style={skeletonStyle.card}>
            <div style={skeletonStyle.cardImage}></div>
            <div style={skeletonStyle.cardText}></div>
            <div style={skeletonStyle.cardTextSmall}></div>
          </div>
        ))}
      </div>
    </div>
  );
}

export default LoadingSkeleton;
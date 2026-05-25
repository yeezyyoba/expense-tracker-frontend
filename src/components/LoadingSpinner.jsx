const LoadingSpinner = ({ label = "Loading...", fullScreen = false }) => {
  return (
    <div className={fullScreen ? "spinner-wrap spinner-wrap-full" : "spinner-wrap"}>
      <div className="spinner" />
      <p>{label}</p>
    </div>
  );
};

export default LoadingSpinner;

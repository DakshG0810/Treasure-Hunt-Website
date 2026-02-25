function Layout({ children }) {
    return (
      <div style={styles.wrapper}>
        {children}
      </div>
    );
  }
  
  const styles = {
    wrapper: {
      minHeight: "100vh",
      background: "linear-gradient(135deg, #0f172a, #020617)",
    },
  };
  
  export default Layout;
import AsideBar from "./aside-bar";

const AppWrapper = ({ children }) => {
  return (
    <div className="h-full">
      <AsideBar />
      <main className="h-full lg:pl-10">
        {children}
      </main>
    </div>
  );
};

export default AppWrapper;
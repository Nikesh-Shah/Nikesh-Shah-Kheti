import Header from "../Header";
import Footer from "../Footer";

const BuyerLayout = ({ children, hideFooter = false }) => {
  return (
    <div className="min-h-screen bg-background flex flex-col">
      <Header />
      <main className="flex-1 container mx-auto px-4 py-8 pb-24 md:pb-8">
        {children}
      </main>
      {!hideFooter && <Footer />}
    </div>
  );
};

export default BuyerLayout;
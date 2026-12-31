// "use client"
import Navbar from "@/components/navigation-bar";
import RegisterForm from "../register/register-form";
import Oauth from "./Oauth-login";
import Loginform from "../login/login-form";

interface maincard {
  isRegister?: boolean;
  h2: string;
  p: string;
}

const MainCard = ({ isRegister, h2, p }: maincard) => {
  return (
    <main className="px-16 flex flex-col">
      <Navbar isRegister={isRegister} />
      <section
        className={`px-24 flex flex-1 flex-col ${isRegister ? "justify-evenly" : "p-20"}`}
      >
        <div className="flex flex-col gap-2">
          <h2 className="text-3xl font-semibold tracking-tight text-foreground">
            {h2}
          </h2>
          <p className="text-sm text-muted-foreground">{p}</p>

          <Oauth />

          {isRegister ? <RegisterForm /> : <Loginform />}
        </div>

        
      </section>
    </main>
  );
};

export default MainCard;

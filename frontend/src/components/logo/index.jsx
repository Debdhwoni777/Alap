import { Link } from "react-router-dom";
import { cn } from "@/lib/utils";

const Logo = ({
  url = "/",
  showText = true,
  imgClass = "w-18 h-18",
  textClass,
}) => (
  <Link to={url} className="flex w-fit items-center gap-2">
    <img
      src="/Alap_Logo.svg"
      alt="Alap Logo"
      className={cn("w-18 h-18 object-contain", imgClass)}
    />

    {showText && (
      <span className={cn("text-lg font-semibold leading-tight", textClass)}>
        Alap
      </span>
    )}
  </Link>
);

export default Logo;

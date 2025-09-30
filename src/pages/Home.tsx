import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Calendar } from "@/components/ui/calendar";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { CalendarIcon, MapPin, Search, Bus } from "lucide-react";
import { format } from "date-fns";
import Navbar from "@/components/Navbar";
import heroImage from "@/assets/hero-bus.jpg";

const Home = () => {
  const navigate = useNavigate();
  const [fromCity, setFromCity] = useState("");
  const [toCity, setToCity] = useState("");
  const [date, setDate] = useState<Date>();

  const handleSearch = () => {
    if (fromCity && toCity && date) {
      const params = new URLSearchParams({
        from: fromCity,
        to: toCity,
        date: format(date, "yyyy-MM-dd"),
      });
      navigate(`/search?${params.toString()}`);
    }
  };

  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      
      <div className="relative h-[600px] overflow-hidden">
        <div className="absolute inset-0">
          <img 
            src={heroImage} 
            alt="Bus Travel" 
            className="h-full w-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-primary/90 to-secondary/70" />
        </div>

        <div className="relative container flex h-full flex-col items-center justify-center text-center">
          <h1 className="mb-4 text-5xl font-bold text-white md:text-6xl">
            Your Journey Starts Here
          </h1>
          <p className="mb-8 text-xl text-white/90 md:text-2xl">
            Book comfortable bus rides to your destination
          </p>

          <div className="w-full max-w-4xl rounded-2xl bg-card p-6 shadow-xl">
            <div className="grid gap-4 md:grid-cols-3">
              <div className="relative">
                <MapPin className="absolute left-3 top-3 h-5 w-5 text-muted-foreground" />
                <Input
                  placeholder="From"
                  value={fromCity}
                  onChange={(e) => setFromCity(e.target.value)}
                  className="pl-10 h-12"
                />
              </div>

              <div className="relative">
                <MapPin className="absolute left-3 top-3 h-5 w-5 text-muted-foreground" />
                <Input
                  placeholder="To"
                  value={toCity}
                  onChange={(e) => setToCity(e.target.value)}
                  className="pl-10 h-12"
                />
              </div>

              <Popover>
                <PopoverTrigger asChild>
                  <Button
                    variant="outline"
                    className="h-12 justify-start text-left font-normal"
                  >
                    <CalendarIcon className="mr-2 h-4 w-4" />
                    {date ? format(date, "PPP") : "Pick a date"}
                  </Button>
                </PopoverTrigger>
                <PopoverContent className="w-auto p-0">
                  <Calendar
                    mode="single"
                    selected={date}
                    onSelect={setDate}
                    initialFocus
                    disabled={(date) => date < new Date()}
                  />
                </PopoverContent>
              </Popover>
            </div>

            <Button
              className="mt-4 w-full h-12 text-lg"
              size="lg"
              onClick={handleSearch}
              disabled={!fromCity || !toCity || !date}
            >
              <Search className="mr-2 h-5 w-5" />
              Search Buses
            </Button>
          </div>
        </div>
      </div>

      <section className="container py-16">
        <h2 className="mb-12 text-center text-4xl font-bold">Why Choose Us?</h2>
        <div className="grid gap-8 md:grid-cols-3">
          <div className="rounded-xl border bg-card p-6 text-center shadow-md transition-all hover:shadow-lg">
            <div className="mb-4 flex justify-center">
              <div className="rounded-full bg-primary/10 p-4">
                <Bus className="h-8 w-8 text-primary" />
              </div>
            </div>
            <h3 className="mb-2 text-xl font-semibold">Comfortable Buses</h3>
            <p className="text-muted-foreground">
              Travel in style with our modern, well-maintained fleet
            </p>
          </div>

          <div className="rounded-xl border bg-card p-6 text-center shadow-md transition-all hover:shadow-lg">
            <div className="mb-4 flex justify-center">
              <div className="rounded-full bg-secondary/10 p-4">
                <MapPin className="h-8 w-8 text-secondary" />
              </div>
            </div>
            <h3 className="mb-2 text-xl font-semibold">Wide Network</h3>
            <p className="text-muted-foreground">
              Connect to destinations across the country
            </p>
          </div>

          <div className="rounded-xl border bg-card p-6 text-center shadow-md transition-all hover:shadow-lg">
            <div className="mb-4 flex justify-center">
              <div className="rounded-full bg-primary/10 p-4">
                <CalendarIcon className="h-8 w-8 text-primary" />
              </div>
            </div>
            <h3 className="mb-2 text-xl font-semibold">Easy Booking</h3>
            <p className="text-muted-foreground">
              Book your tickets in just a few clicks
            </p>
          </div>
        </div>
      </section>
    </div>
  );
};

export default Home;

import { useEffect, useState } from "react";
import { useSearchParams, useNavigate } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import Navbar from "@/components/Navbar";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardFooter, CardHeader } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Bus, Clock, MapPin, Armchair } from "lucide-react";
import { format } from "date-fns";

interface BusSchedule {
  id: string;
  departure_time: string;
  arrival_time: string;
  price: number;
  available_seats: number;
  buses: {
    id: string;
    name: string;
    bus_type: string;
    amenities: string[];
  };
  routes: {
    from_city: string;
    to_city: string;
    duration: string;
  };
}

const SearchResults = () => {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const [schedules, setSchedules] = useState<BusSchedule[]>([]);
  const [loading, setLoading] = useState(true);

  const from = searchParams.get("from");
  const to = searchParams.get("to");
  const date = searchParams.get("date");

  useEffect(() => {
    const fetchSchedules = async () => {
      if (!from || !to || !date) return;

      const { data, error } = await supabase
        .from("bus_schedules")
        .select(`
          *,
          buses (*),
          routes (*)
        `)
        .eq("travel_date", date)
        .ilike("routes.from_city", `%${from}%`)
        .ilike("routes.to_city", `%${to}%`)
        .gt("available_seats", 0);

      if (!error && data) {
        setSchedules(data as any);
      }
      setLoading(false);
    };

    fetchSchedules();
  }, [from, to, date]);

  if (loading) {
    return (
      <div className="min-h-screen bg-background">
        <Navbar />
        <div className="container py-8">
          <div className="text-center">Loading buses...</div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      
      <div className="bg-gradient-to-r from-primary to-secondary py-8 text-white">
        <div className="container">
          <h1 className="text-3xl font-bold mb-2">Available Buses</h1>
          <div className="flex items-center gap-4 text-lg">
            <span className="flex items-center gap-2">
              <MapPin className="h-5 w-5" />
              {from}
            </span>
            <span>→</span>
            <span className="flex items-center gap-2">
              <MapPin className="h-5 w-5" />
              {to}
            </span>
            <span className="ml-4">
              {date && format(new Date(date), "PPP")}
            </span>
          </div>
        </div>
      </div>

      <div className="container py-8">
        {schedules.length === 0 ? (
          <Card className="text-center p-8">
            <p className="text-lg text-muted-foreground">
              No buses found for this route. Try different cities or dates.
            </p>
            <Button className="mt-4" onClick={() => navigate("/")}>
              Search Again
            </Button>
          </Card>
        ) : (
          <div className="space-y-4">
            {schedules.map((schedule) => (
              <Card key={schedule.id} className="overflow-hidden transition-all hover:shadow-lg">
                <CardHeader className="bg-muted/50">
                  <div className="flex items-start justify-between">
                    <div>
                      <h3 className="text-xl font-bold flex items-center gap-2">
                        <Bus className="h-5 w-5 text-primary" />
                        {schedule.buses.name}
                      </h3>
                      <Badge variant="secondary" className="mt-1">
                        {schedule.buses.bus_type}
                      </Badge>
                    </div>
                    <div className="text-right">
                      <div className="text-3xl font-bold text-primary">
                        ₹{schedule.price}
                      </div>
                      <div className="text-sm text-muted-foreground">per seat</div>
                    </div>
                  </div>
                </CardHeader>

                <CardContent className="pt-6">
                  <div className="grid md:grid-cols-3 gap-6">
                    <div className="flex items-center gap-3">
                      <Clock className="h-5 w-5 text-muted-foreground" />
                      <div>
                        <div className="font-semibold">{schedule.departure_time}</div>
                        <div className="text-sm text-muted-foreground">Departure</div>
                      </div>
                    </div>

                    <div className="flex items-center gap-3">
                      <Clock className="h-5 w-5 text-muted-foreground" />
                      <div>
                        <div className="font-semibold">{schedule.arrival_time}</div>
                        <div className="text-sm text-muted-foreground">Arrival</div>
                      </div>
                    </div>

                    <div className="flex items-center gap-3">
                      <Armchair className="h-5 w-5 text-muted-foreground" />
                      <div>
                        <div className="font-semibold">{schedule.available_seats} seats</div>
                        <div className="text-sm text-muted-foreground">Available</div>
                      </div>
                    </div>
                  </div>

                  {schedule.buses.amenities && schedule.buses.amenities.length > 0 && (
                    <div className="mt-4 flex flex-wrap gap-2">
                      {schedule.buses.amenities.map((amenity) => (
                        <Badge key={amenity} variant="outline">
                          {amenity}
                        </Badge>
                      ))}
                    </div>
                  )}
                </CardContent>

                <CardFooter className="bg-muted/30">
                  <Button
                    className="w-full"
                    onClick={() => navigate(`/bus/${schedule.id}`)}
                  >
                    Select Seats
                  </Button>
                </CardFooter>
              </Card>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default SearchResults;

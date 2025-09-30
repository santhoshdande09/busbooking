import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import Navbar from "@/components/Navbar";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Bus, Calendar, MapPin, Ticket } from "lucide-react";
import { format } from "date-fns";

interface Booking {
  id: string;
  booking_date: string;
  passenger_name: string;
  total_amount: number;
  seat_numbers: string[];
  status: string;
  bus_schedules: {
    travel_date: string;
    departure_time: string;
    buses: {
      name: string;
      bus_type: string;
    };
    routes: {
      from_city: string;
      to_city: string;
    };
  };
}

const MyBookings = () => {
  const navigate = useNavigate();
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchBookings = async () => {
      const { data: { session } } = await supabase.auth.getSession();
      
      if (!session) {
        navigate("/auth");
        return;
      }

      const { data, error } = await supabase
        .from("bookings")
        .select(`
          *,
          bus_schedules (
            travel_date,
            departure_time,
            buses (name, bus_type),
            routes (from_city, to_city)
          )
        `)
        .eq("user_id", session.user.id)
        .order("booking_date", { ascending: false });

      if (!error && data) {
        setBookings(data as any);
      }
      setLoading(false);
    };

    fetchBookings();
  }, [navigate]);

  if (loading) {
    return (
      <div className="min-h-screen bg-background">
        <Navbar />
        <div className="container py-8">Loading your bookings...</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <Navbar />

      <div className="bg-gradient-to-r from-primary to-secondary py-8 text-white">
        <div className="container">
          <h1 className="text-3xl font-bold flex items-center gap-3">
            <Ticket className="h-8 w-8" />
            My Bookings
          </h1>
        </div>
      </div>

      <div className="container py-8">
        {bookings.length === 0 ? (
          <Card className="text-center p-8">
            <p className="text-lg text-muted-foreground mb-4">
              You haven't made any bookings yet
            </p>
            <Badge variant="outline" className="text-base px-4 py-2">
              Start your journey today!
            </Badge>
          </Card>
        ) : (
          <div className="grid gap-6 md:grid-cols-2">
            {bookings.map((booking) => (
              <Card key={booking.id} className="overflow-hidden hover:shadow-lg transition-all">
                <CardHeader className="bg-gradient-to-r from-primary/10 to-secondary/10">
                  <CardTitle className="flex items-center justify-between">
                    <span className="flex items-center gap-2">
                      <Bus className="h-5 w-5 text-primary" />
                      {booking.bus_schedules.buses.name}
                    </span>
                    <Badge
                      variant={booking.status === "confirmed" ? "default" : "secondary"}
                    >
                      {booking.status}
                    </Badge>
                  </CardTitle>
                </CardHeader>

                <CardContent className="pt-6 space-y-4">
                  <div className="flex items-center gap-3 text-lg">
                    <MapPin className="h-5 w-5 text-muted-foreground" />
                    <span className="font-semibold">
                      {booking.bus_schedules.routes.from_city}
                    </span>
                    <span>→</span>
                    <span className="font-semibold">
                      {booking.bus_schedules.routes.to_city}
                    </span>
                  </div>

                  <div className="grid grid-cols-2 gap-4 text-sm">
                    <div className="flex items-center gap-2">
                      <Calendar className="h-4 w-4 text-muted-foreground" />
                      <div>
                        <div className="text-muted-foreground">Travel Date</div>
                        <div className="font-semibold">
                          {format(new Date(booking.bus_schedules.travel_date), "PPP")}
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center gap-2">
                      <Bus className="h-4 w-4 text-muted-foreground" />
                      <div>
                        <div className="text-muted-foreground">Departure</div>
                        <div className="font-semibold">
                          {booking.bus_schedules.departure_time}
                        </div>
                      </div>
                    </div>
                  </div>

                  <div className="pt-4 border-t">
                    <div className="flex items-center justify-between">
                      <div>
                        <div className="text-sm text-muted-foreground">Seats</div>
                        <div className="font-semibold">{booking.seat_numbers.join(", ")}</div>
                      </div>
                      <div className="text-right">
                        <div className="text-sm text-muted-foreground">Total Amount</div>
                        <div className="text-2xl font-bold text-primary">
                          ₹{booking.total_amount}
                        </div>
                      </div>
                    </div>
                  </div>

                  <div className="pt-2 text-xs text-muted-foreground">
                    Booked on {format(new Date(booking.booking_date), "PPP")}
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default MyBookings;

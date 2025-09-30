import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import Navbar from "@/components/Navbar";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useToast } from "@/hooks/use-toast";
import { Armchair, User, Mail, Phone, Calendar } from "lucide-react";

interface Schedule {
  id: string;
  price: number;
  available_seats: number;
  buses: {
    name: string;
    bus_type: string;
    total_seats: number;
  };
  routes: {
    from_city: string;
    to_city: string;
  };
}

const BusDetails = () => {
  const { scheduleId } = useParams();
  const navigate = useNavigate();
  const { toast } = useToast();
  const [schedule, setSchedule] = useState<Schedule | null>(null);
  const [selectedSeats, setSelectedSeats] = useState<number[]>([]);
  const [passengerName, setPassengerName] = useState("");
  const [passengerEmail, setPassengerEmail] = useState("");
  const [passengerPhone, setPassengerPhone] = useState("");
  const [passengerAge, setPassengerAge] = useState("");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const fetchSchedule = async () => {
      const { data, error } = await supabase
        .from("bus_schedules")
        .select(`
          *,
          buses (*),
          routes (*)
        `)
        .eq("id", scheduleId)
        .single();

      if (!error && data) {
        setSchedule(data as any);
      }
    };

    fetchSchedule();
  }, [scheduleId]);

  const toggleSeat = (seatNumber: number) => {
    if (selectedSeats.includes(seatNumber)) {
      setSelectedSeats(selectedSeats.filter((s) => s !== seatNumber));
    } else {
      setSelectedSeats([...selectedSeats, seatNumber]);
    }
  };

  const handleBooking = async () => {
    if (!schedule) return;

    const { data: { session } } = await supabase.auth.getSession();
    if (!session) {
      toast({
        title: "Login Required",
        description: "Please login to book tickets",
        variant: "destructive",
      });
      navigate("/auth");
      return;
    }

    if (selectedSeats.length === 0) {
      toast({
        title: "Select Seats",
        description: "Please select at least one seat",
        variant: "destructive",
      });
      return;
    }

    if (!passengerName || !passengerEmail || !passengerPhone || !passengerAge) {
      toast({
        title: "Complete Details",
        description: "Please fill in all passenger details",
        variant: "destructive",
      });
      return;
    }

    setLoading(true);

    const totalAmount = schedule.price * selectedSeats.length;

    const { data, error } = await supabase
      .from("bookings")
      .insert({
        user_id: session.user.id,
        schedule_id: scheduleId!,
        passenger_name: passengerName,
        passenger_email: passengerEmail,
        passenger_phone: passengerPhone,
        passenger_age: parseInt(passengerAge),
        total_amount: totalAmount,
        seat_numbers: selectedSeats.map(String),
        status: "confirmed",
      })
      .select()
      .single();

    if (error) {
      toast({
        title: "Booking Failed",
        description: error.message,
        variant: "destructive",
      });
    } else {
      await supabase
        .from("bus_schedules")
        .update({ available_seats: schedule.available_seats - selectedSeats.length })
        .eq("id", scheduleId);

      toast({
        title: "Booking Confirmed!",
        description: `Successfully booked ${selectedSeats.length} seat(s)`,
      });
      navigate("/bookings");
    }

    setLoading(false);
  };

  if (!schedule) {
    return (
      <div className="min-h-screen bg-background">
        <Navbar />
        <div className="container py-8">Loading...</div>
      </div>
    );
  }

  const totalSeats = schedule.buses.total_seats;
  const seatsPerRow = 4;
  const rows = Math.ceil(totalSeats / seatsPerRow);

  return (
    <div className="min-h-screen bg-background">
      <Navbar />

      <div className="bg-gradient-to-r from-primary to-secondary py-6 text-white">
        <div className="container">
          <h1 className="text-2xl font-bold">{schedule.buses.name}</h1>
          <p className="text-lg">
            {schedule.routes.from_city} → {schedule.routes.to_city}
          </p>
        </div>
      </div>

      <div className="container py-8">
        <div className="grid gap-8 lg:grid-cols-2">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Armchair className="h-5 w-5" />
                Select Your Seats
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="mb-6 flex items-center justify-center gap-8 text-sm">
                <div className="flex items-center gap-2">
                  <div className="h-8 w-8 rounded border-2 border-border bg-card" />
                  <span>Available</span>
                </div>
                <div className="flex items-center gap-2">
                  <div className="h-8 w-8 rounded border-2 border-primary bg-primary" />
                  <span>Selected</span>
                </div>
              </div>

              <div className="space-y-2">
                {Array.from({ length: rows }).map((_, rowIndex) => (
                  <div key={rowIndex} className="flex justify-center gap-2">
                    {Array.from({ length: seatsPerRow }).map((_, colIndex) => {
                      const seatNumber = rowIndex * seatsPerRow + colIndex + 1;
                      if (seatNumber > totalSeats) return null;

                      const isSelected = selectedSeats.includes(seatNumber);

                      return (
                        <button
                          key={seatNumber}
                          onClick={() => toggleSeat(seatNumber)}
                          className={`h-12 w-12 rounded border-2 font-semibold transition-all ${
                            isSelected
                              ? "border-primary bg-primary text-white"
                              : "border-border bg-card hover:border-primary"
                          }`}
                        >
                          {seatNumber}
                        </button>
                      );
                    })}
                  </div>
                ))}
              </div>

              <div className="mt-6 rounded-lg bg-muted p-4">
                <div className="flex items-center justify-between">
                  <span className="font-semibold">Selected Seats:</span>
                  <span className="text-lg font-bold text-primary">
                    {selectedSeats.length > 0 ? selectedSeats.join(", ") : "None"}
                  </span>
                </div>
                <div className="mt-2 flex items-center justify-between">
                  <span className="font-semibold">Total Amount:</span>
                  <span className="text-2xl font-bold text-primary">
                    ₹{schedule.price * selectedSeats.length}
                  </span>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Passenger Details</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="name" className="flex items-center gap-2">
                  <User className="h-4 w-4" />
                  Full Name
                </Label>
                <Input
                  id="name"
                  placeholder="Enter your name"
                  value={passengerName}
                  onChange={(e) => setPassengerName(e.target.value)}
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="email" className="flex items-center gap-2">
                  <Mail className="h-4 w-4" />
                  Email
                </Label>
                <Input
                  id="email"
                  type="email"
                  placeholder="your@email.com"
                  value={passengerEmail}
                  onChange={(e) => setPassengerEmail(e.target.value)}
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="phone" className="flex items-center gap-2">
                  <Phone className="h-4 w-4" />
                  Phone Number
                </Label>
                <Input
                  id="phone"
                  placeholder="+1234567890"
                  value={passengerPhone}
                  onChange={(e) => setPassengerPhone(e.target.value)}
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="age" className="flex items-center gap-2">
                  <Calendar className="h-4 w-4" />
                  Age
                </Label>
                <Input
                  id="age"
                  type="number"
                  placeholder="25"
                  value={passengerAge}
                  onChange={(e) => setPassengerAge(e.target.value)}
                />
              </div>

              <Button
                className="w-full mt-6"
                size="lg"
                onClick={handleBooking}
                disabled={loading || selectedSeats.length === 0}
              >
                {loading ? "Processing..." : "Confirm Booking"}
              </Button>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
};

export default BusDetails;

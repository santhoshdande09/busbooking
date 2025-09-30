import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import Navbar from "@/components/Navbar";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useToast } from "@/hooks/use-toast";
import { Bus, Route, Calendar, BarChart3 } from "lucide-react";

const Admin = () => {
  const navigate = useNavigate();
  const { toast } = useToast();
  const [loading, setLoading] = useState(false);

  // Bus form state
  const [busName, setBusName] = useState("");
  const [busNumber, setBusNumber] = useState("");
  const [totalSeats, setTotalSeats] = useState("40");
  const [busType, setBusType] = useState("AC Sleeper");

  // Route form state
  const [fromCity, setFromCity] = useState("");
  const [toCity, setToCity] = useState("");
  const [distance, setDistance] = useState("");
  const [duration, setDuration] = useState("");

  useEffect(() => {
    const checkAuth = async () => {
      const { data: { session } } = await supabase.auth.getSession();
      if (!session) {
        navigate("/auth");
      }
    };
    checkAuth();
  }, [navigate]);

  const handleAddBus = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    const { error } = await supabase.from("buses").insert({
      name: busName,
      bus_number: busNumber,
      total_seats: parseInt(totalSeats),
      bus_type: busType,
      amenities: ["WiFi", "AC", "Charging Port"],
    });

    if (error) {
      toast({
        title: "Error",
        description: error.message,
        variant: "destructive",
      });
    } else {
      toast({
        title: "Success",
        description: "Bus added successfully",
      });
      setBusName("");
      setBusNumber("");
      setTotalSeats("40");
      setBusType("AC Sleeper");
    }

    setLoading(false);
  };

  const handleAddRoute = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    const { error } = await supabase.from("routes").insert({
      from_city: fromCity,
      to_city: toCity,
      distance: parseInt(distance),
      duration,
    });

    if (error) {
      toast({
        title: "Error",
        description: error.message,
        variant: "destructive",
      });
    } else {
      toast({
        title: "Success",
        description: "Route added successfully",
      });
      setFromCity("");
      setToCity("");
      setDistance("");
      setDuration("");
    }

    setLoading(false);
  };

  return (
    <div className="min-h-screen bg-background">
      <Navbar />

      <div className="bg-gradient-to-r from-primary to-secondary py-8 text-white">
        <div className="container">
          <h1 className="text-3xl font-bold flex items-center gap-3">
            <BarChart3 className="h-8 w-8" />
            Admin Dashboard
          </h1>
          <p className="text-white/90 mt-2">Manage buses, routes, and bookings</p>
        </div>
      </div>

      <div className="container py-8">
        <Tabs defaultValue="buses" className="w-full">
          <TabsList className="grid w-full grid-cols-3 mb-8">
            <TabsTrigger value="buses">
              <Bus className="mr-2 h-4 w-4" />
              Buses
            </TabsTrigger>
            <TabsTrigger value="routes">
              <Route className="mr-2 h-4 w-4" />
              Routes
            </TabsTrigger>
            <TabsTrigger value="schedules">
              <Calendar className="mr-2 h-4 w-4" />
              Schedules
            </TabsTrigger>
          </TabsList>

          <TabsContent value="buses">
            <Card>
              <CardHeader>
                <CardTitle>Add New Bus</CardTitle>
              </CardHeader>
              <CardContent>
                <form onSubmit={handleAddBus} className="space-y-4">
                  <div className="grid md:grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label htmlFor="bus-name">Bus Name</Label>
                      <Input
                        id="bus-name"
                        placeholder="Express Travels"
                        value={busName}
                        onChange={(e) => setBusName(e.target.value)}
                        required
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="bus-number">Bus Number</Label>
                      <Input
                        id="bus-number"
                        placeholder="BUS-001"
                        value={busNumber}
                        onChange={(e) => setBusNumber(e.target.value)}
                        required
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="total-seats">Total Seats</Label>
                      <Input
                        id="total-seats"
                        type="number"
                        value={totalSeats}
                        onChange={(e) => setTotalSeats(e.target.value)}
                        required
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="bus-type">Bus Type</Label>
                      <Input
                        id="bus-type"
                        placeholder="AC Sleeper"
                        value={busType}
                        onChange={(e) => setBusType(e.target.value)}
                        required
                      />
                    </div>
                  </div>
                  <Button type="submit" disabled={loading}>
                    {loading ? "Adding..." : "Add Bus"}
                  </Button>
                </form>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="routes">
            <Card>
              <CardHeader>
                <CardTitle>Add New Route</CardTitle>
              </CardHeader>
              <CardContent>
                <form onSubmit={handleAddRoute} className="space-y-4">
                  <div className="grid md:grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label htmlFor="from-city">From City</Label>
                      <Input
                        id="from-city"
                        placeholder="New York"
                        value={fromCity}
                        onChange={(e) => setFromCity(e.target.value)}
                        required
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="to-city">To City</Label>
                      <Input
                        id="to-city"
                        placeholder="Boston"
                        value={toCity}
                        onChange={(e) => setToCity(e.target.value)}
                        required
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="distance">Distance (km)</Label>
                      <Input
                        id="distance"
                        type="number"
                        placeholder="350"
                        value={distance}
                        onChange={(e) => setDistance(e.target.value)}
                        required
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="duration">Duration</Label>
                      <Input
                        id="duration"
                        placeholder="6h 30m"
                        value={duration}
                        onChange={(e) => setDuration(e.target.value)}
                        required
                      />
                    </div>
                  </div>
                  <Button type="submit" disabled={loading}>
                    {loading ? "Adding..." : "Add Route"}
                  </Button>
                </form>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="schedules">
            <Card>
              <CardHeader>
                <CardTitle>Schedule Management</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-muted-foreground">
                  Schedule management interface coming soon. Here you'll be able to create and manage bus schedules.
                </p>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
};

export default Admin;

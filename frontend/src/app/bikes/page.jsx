import VehicleListing from '@/components/VehicleListing';

export default function BikesPage() {
  return <VehicleListing title="Bikes for Rent" defaultType="bike" hideTypeFilter={true} />;
}

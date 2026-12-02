export interface BusStopSchedule {
  stopName: string;
  morningPickup: string;
  eveningDrop: string;
}

export interface BusRouteData {
  id: string;
  busNumber: string;
  routeName: string;
  driverName: string;
  contactNumber: string;
  capacity: string;
  morningSchedule: {
    startLocation: string;
    startTime: string;
    campusArrival: string;
  };
  eveningSchedule: {
    campusDeparture: string;
    finalDropTime: string;
  };
  stops: BusStopSchedule[];
}

export const VISHNU_BUS_ROUTES: BusRouteData[] = [
  {
    id: 'route-vitb-01',
    busNumber: 'VITB-01',
    routeName: 'Bhimavaram Town Route',
    driverName: 'K. Ramana',
    contactNumber: '+91 98480 12341',
    capacity: '55 Seater Super Deluxe',
    morningSchedule: {
      startLocation: 'Bhimavaram Bus Stand',
      startTime: '7:15 AM',
      campusArrival: '7:50 AM'
    },
    eveningSchedule: {
      campusDeparture: '4:15 PM',
      finalDropTime: '4:50 PM'
    },
    stops: [
      { stopName: 'Bhimavaram Bus Stand', morningPickup: '7:15 AM', eveningDrop: '4:50 PM' },
      { stopName: 'Gandhi Nagar', morningPickup: '7:25 AM', eveningDrop: '4:40 PM' },
      { stopName: 'Kovvada Junction', morningPickup: '7:35 AM', eveningDrop: '4:30 PM' },
      { stopName: 'VITB Campus', morningPickup: '7:50 AM (Arrival)', eveningDrop: '4:15 PM (Departure)' }
    ]
  },
  {
    id: 'route-vitb-02',
    busNumber: 'VITB-02',
    routeName: 'Undi Route',
    driverName: 'M. Srinivasa Rao',
    contactNumber: '+91 98480 12342',
    capacity: '55 Seater Super Deluxe',
    morningSchedule: {
      startLocation: 'Undi',
      startTime: '7:00 AM',
      campusArrival: '7:50 AM'
    },
    eveningSchedule: {
      campusDeparture: '4:15 PM',
      finalDropTime: '5:05 PM'
    },
    stops: [
      { stopName: 'Undi', morningPickup: '7:00 AM', eveningDrop: '5:05 PM' },
      { stopName: 'Vissakoderu', morningPickup: '7:15 AM', eveningDrop: '4:50 PM' },
      { stopName: 'Kalla', morningPickup: '7:30 AM', eveningDrop: '4:35 PM' },
      { stopName: 'VITB Campus', morningPickup: '7:50 AM (Arrival)', eveningDrop: '4:15 PM (Departure)' }
    ]
  },
  {
    id: 'route-vitb-03',
    busNumber: 'VITB-03',
    routeName: 'Palakollu Route',
    driverName: 'Ch. Satyanarayana',
    contactNumber: '+91 98480 12343',
    capacity: '60 Seater Express',
    morningSchedule: {
      startLocation: 'Palakollu',
      startTime: '6:45 AM',
      campusArrival: '7:55 AM'
    },
    eveningSchedule: {
      campusDeparture: '4:20 PM',
      finalDropTime: '5:30 PM'
    },
    stops: [
      { stopName: 'Palakollu', morningPickup: '6:45 AM', eveningDrop: '5:30 PM' },
      { stopName: 'Narasapuram Road', morningPickup: '7:05 AM', eveningDrop: '5:10 PM' },
      { stopName: 'Akiveedu', morningPickup: '7:25 AM', eveningDrop: '4:50 PM' },
      { stopName: 'VITB Campus', morningPickup: '7:55 AM (Arrival)', eveningDrop: '4:20 PM (Departure)' }
    ]
  },
  {
    id: 'route-vitb-04',
    busNumber: 'VITB-04',
    routeName: 'Tanuku Route',
    driverName: 'P. Veera Raju',
    contactNumber: '+91 98480 12344',
    capacity: '55 Seater Express',
    morningSchedule: {
      startLocation: 'Tanuku',
      startTime: '6:50 AM',
      campusArrival: '7:50 AM'
    },
    eveningSchedule: {
      campusDeparture: '4:15 PM',
      finalDropTime: '5:15 PM'
    },
    stops: [
      { stopName: 'Tanuku', morningPickup: '6:50 AM', eveningDrop: '5:15 PM' },
      { stopName: 'Attili', morningPickup: '7:10 AM', eveningDrop: '4:55 PM' },
      { stopName: 'Penugonda', morningPickup: '7:30 AM', eveningDrop: '4:35 PM' },
      { stopName: 'VITB Campus', morningPickup: '7:50 AM (Arrival)', eveningDrop: '4:15 PM (Departure)' }
    ]
  },
  {
    id: 'route-vitb-05',
    busNumber: 'VITB-05',
    routeName: 'Narasapuram Route',
    driverName: 'G. Appa Rao',
    contactNumber: '+91 98480 12345',
    capacity: '60 Seater Express',
    morningSchedule: {
      startLocation: 'Narasapuram',
      startTime: '6:55 AM',
      campusArrival: '7:55 AM'
    },
    eveningSchedule: {
      campusDeparture: '4:20 PM',
      finalDropTime: '5:20 PM'
    },
    stops: [
      { stopName: 'Narasapuram', morningPickup: '6:55 AM', eveningDrop: '5:20 PM' },
      { stopName: 'Mogalthur', morningPickup: '7:15 AM', eveningDrop: '5:00 PM' },
      { stopName: 'Veeravasaram', morningPickup: '7:35 AM', eveningDrop: '4:40 PM' },
      { stopName: 'VITB Campus', morningPickup: '7:55 AM (Arrival)', eveningDrop: '4:20 PM (Departure)' }
    ]
  }
];

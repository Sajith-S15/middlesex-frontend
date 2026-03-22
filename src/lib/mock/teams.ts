import { Team } from "../types";

export const mockTeams: Team[] = [
  {
    id: "t1",
    name: "Ealing CC 1st XI",
    club: "Ealing CC",
    division: "Division 1",
    captainId: "p2",
    playerIds: ["p1", "p2", "p3", "p4", "p5", "p6", "p7", "p8"],
  },
  {
    id: "t2",
    name: "Ealing CC 2nd XI",
    club: "Ealing CC",
    division: "Division 2",
    captainId: "p9",
    playerIds: [],
  },
];

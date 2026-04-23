
import { OfficeSuite } from "@/types/workspace";
import { alakaFirstFloorSuites } from "./first-floor";
import { alakaSecondFloorSuites } from "./second-floor"; 

// Combine all Alaka suites from different floor files
export const alakaSuites: OfficeSuite[] = [
  ...alakaFirstFloorSuites,
  ...alakaSecondFloorSuites
];

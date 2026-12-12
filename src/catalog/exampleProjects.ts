/**
 * Example projects offered on the homepage and in an empty workspace. Each prompt is one the built-in planner turns
 * into a complete build, with every electrical part wired and a starter sketch (engine/__tests__/exampleProjects.test.ts
 * checks this), so an example never ends in a pile of unwired parts. Plain data with no imports: the homepage loads it.
 */
export interface ExampleProject {
  id: string;
  /** The kind of project, as a short label. */
  area: string;
  title: string;
  /** What is sent to the Design chat. */
  prompt: string;
  /** The main parts the build uses, as people search for them. */
  parts: readonly string[];
}

export const EXAMPLE_PROJECTS: readonly ExampleProject[] = [
  {
    id: 'parking_sensor',
    area: 'Automotive',
    title: 'Parking distance meter',
    prompt: 'A parking distance meter with an HC-SR04, a 16x2 LCD and two LEDs',
    parts: ['HC-SR04', '16x2 I2C LCD', 'LEDs'],
  },
  {
    id: 'orientation_monitor',
    area: 'Motion sensing',
    title: 'Orientation monitor',
    prompt: 'An orientation monitor with an MPU6050 and an OLED',
    parts: ['MPU6050', 'SSD1306 OLED', 'ESP32'],
  },
  {
    id: 'status_panel',
    area: 'Displays and input',
    title: 'Desk status panel',
    prompt: 'A desk status panel with a 20x4 LCD, a start button and a status LED',
    parts: ['20x4 I2C LCD', 'Button', 'LED'],
  },
  {
    id: 'camera_station',
    area: 'Cameras',
    title: 'Camera station',
    prompt: 'A camera station with an ESP32-CAM and a status OLED',
    parts: ['ESP32-CAM', 'SSD1306 OLED', 'LM2596 buck'],
  },
  {
    id: 'obstacle_rover',
    area: 'Robotics',
    title: 'Obstacle-avoiding rover',
    prompt: 'A rover that avoids walls and shows the distance on a screen',
    parts: ['HC-SR04', 'DRV8833', 'TT gear motors'],
  },
  {
    id: 'quadcopter',
    area: 'Drones',
    title: '5-inch quadcopter',
    prompt: 'A 5-inch quadcopter',
    parts: ['F7 flight stack', '2207 motors', '6S LiPo'],
  },
];

/** The longest prompt the homepage hands to the workspace. */
export const MAX_START_PROMPT = 600;

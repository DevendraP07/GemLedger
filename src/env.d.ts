declare module "@/styles/*.css" {
	const content: any;
	export default content;
}

declare module "*.css" {
	const content: any;
	export default content;
}

export { env } from "./env.js";

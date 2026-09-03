import serverless from "serverless-http";
import { aplicacion } from "../../server/index.js";

export const handler = serverless(aplicacion);

import dotenv from "dotenv";
import axios from "axios";
import type { PipedrivePerson } from "./types/pipedrive";
import inputData from "./mappings/inputData.json";
import mappings from "./mappings/mappings.json";

dotenv.config();

const apiKey = process.env.PIPEDRIVE_API_KEY;
const companyDomain = process.env.PIPEDRIVE_COMPANY_DOMAIN;

if (!apiKey || !companyDomain) {
  throw new Error("Missing PIPEDRIVE_API_KEY or PIPEDRIVE_COMPANY_DOMAIN in .env file");
}

// Maps your input JSON fields to Pipedrive fields
const mapInputToPipedrive = (input: Record<string, any>) => {
  return mappings.reduce((acc: Record<string, any>, map: any) => {
    const keys = map.inputKey.split(".");
    let value = input;
    for (const key of keys) {
      value = value?.[key];
    }
    acc[map.pipedriveKey] = value;
    return acc;
  }, {});
};

const syncPdPerson = async (): Promise<PipedrivePerson> => {
  try {
    const mappedData = mapInputToPipedrive(inputData);

    const response = await axios.post(
      `https://${companyDomain}.pipedrive.com/api/v1/persons?api_token=${apiKey}`,
      mappedData
    );

    return response.data.data as PipedrivePerson;
  } catch (error) {
    console.error("Error syncing person to Pipedrive:", error);
    throw error;
  }
};

syncPdPerson()
  .then((person) => console.log("Synced person:", person))
  .catch((err) => console.error(err));

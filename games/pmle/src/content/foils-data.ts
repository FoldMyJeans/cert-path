// Tempting wrong versions of each unit 2 idea, for the match step. Each is the honest case for another option.
export const foilsData: Record<string, { text: string; why: string }[]> = {
  'data-1': [
    { text: 'A test score that high means the test rows were too much like the training rows. Split by date, so the test rows come after the training rows, and the held back score falls to what the model really does live.',
      why: 'A date split makes the test more like the future, but the delivery scan time would still be in every row and still hand the model the answer. Only dropping columns filled in after 8 am closes the gap.' },
    { text: 'Late parcels are only 8 in 100, so the model barely learns them. Weight late parcels more in training, and the live score climbs toward the held back one.',
      why: 'The model caught 99 of 100 late parcels in its test, so it did not ignore them. The test was rigged by columns that are only known after delivery.' },
  ],
  'data-2': [
    { text: 'The test fell from 84 to 71 because late parcels are rare and the model barely learned them. Weight late parcels more, or copy them (upsampling), so both the test rows and November see more of them.',
      why: 'Rare outcomes are fixed in the training rows only, and they are not why November fell. A random test held days from every month, new depots and storms included, so it was easier than the future.' },
    { text: 'Storms last several days, so a random split puts one storm day in training and the next in the test, and the score looks too good. Drop the weather column, and the random test becomes honest.',
      why: 'Storm days still land on both sides of a random split, with or without the column, and the July depots still put the future into training. Splitting by date fixes both.' },
  ],
  'data-3': [
    { text: 'When data is too big for one machine, build a pipeline that spreads the work over many machines. Dataflow adds machines as the log grows, so 6 TB is no trouble, and the same pipeline can stream new scans later.',
      why: 'Dataflow would work, but the scan log already sits in BigQuery, and grouping it is plain SQL. A pipeline adds code and a service to run, for no gain.' },
    { text: 'When a notebook runs out of memory, give it more memory. A machine with 1 TB loads far more rows, pandas stays the tool the analysts know, and nothing new has to be learned.',
      why: 'The log is 6 TB and grows 200 GB a month, so 1 TB of memory still cannot hold it. SQL in BigQuery works on it where it lives.' },
  ],
  'data-4': [
    { text: 'Personal data is a question of who may read it. Put policy tags on name and phone, so only Freight HR can open those columns, and everyone else keeps working in the same table as before.',
      why: 'Tags control who can read the columns, but the names and phones stay in the table the contractor trains on. The model never needs them, so removing them is safer.' },
    { text: 'Personal data must be protected, so encrypt the table with a key Freight holds. If anything goes wrong, Freight revokes the key and the data becomes unreadable everywhere. Nobody has to change a query, and the contractor works exactly as planned.',
      why: 'Encryption protects the data from outsiders, but everyone allowed in still reads every name. The 6 analysts and the contractor would still see the drivers.' },
  ],
  'data-5': [
    { text: 'When a shared machine causes trouble, give each person their own: one Workbench instance each, no public IP, shut down when idle. Each person\'s work is then their own, and the weekend bill stops.',
      why: 'It stops the bill, but 5 machines are 5 machines to look after, and notebooks still travel by email. Colab Enterprise shares the notebooks through IAM, and Google runs the machines.' },
    { text: 'The danger here is the data on a shared machine. Encrypt its disk with Freight\'s own keys and keep the one login, so nothing changes for the team but the data is safe.',
      why: 'Encryption does not say who ran which cell, stop the weekend bill, or end the emailed copies. The one login is the problem.' },
  ],
  'data-6': [
    { text: 'When runs cannot be repeated, turn the notebook into a pipeline. Each run then follows the same steps and records its inputs and outputs, so any good result can be made again.',
      why: 'A pipeline repeats a recipe you have settled on. Mirae changes the weeks and settings several times a day, so she first needs to log and compare tries, which is what Experiments does.' },
    { text: 'To find out how the best model was made, read its lineage in ML Metadata. It records which data and code made each model, so run 23 can be traced back.',
      why: 'Lineage is only there if runs were recorded, and her notebook writes nothing down. Logging each run to Experiments is what creates the record.' },
  ],
};

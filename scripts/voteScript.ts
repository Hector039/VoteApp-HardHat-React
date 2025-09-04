import { network } from "hardhat";

const { ethers } = await network.connect({
	network: "ganache",
	chainType: "http",
});

const votationStatus = ["CLOSED", "OPEN", "ENDED"];

const [sender] = await ethers.getSigners();
const signer = await ethers.getSigners();
console.log("signer 1:", signer[1].address);
console.log("signer 2:", signer[2].address);
console.log("signer 3:", signer[3].address);
console.log("Sender Address:", sender.address);

//Deploy with the first signer wich is the designed admin
const VoteContract = await ethers.getContractFactory("Vote");
const voteContract = await VoteContract.deploy(sender.address);

//Check the initial votation status and admin address
const voteStatus = await voteContract.votationStatus();
console.log("Vote status:", votationStatus[Number(voteStatus)]);
const adminAddress = await voteContract.admin();
console.log("Admin address:", adminAddress);

//Add candidates with the admin account
console.log("-".repeat(50));
console.log("Adding candidates...");
await voteContract.addCandidate("Alice");
await voteContract.addCandidate("Bob");

const newCandidateEvent = await voteContract.queryFilter(
	voteContract.filters.NewCandidate()
);
for (const event of newCandidateEvent) {
	console.log("New candidate added:", event.args?.[0]);
}
//check the number of candidates
const candidates = await voteContract.candidatesCount();
console.log("Number of candidates:", candidates);

//request to vote
console.log("-".repeat(50));
console.log("Requesting to vote with different signers...");
await voteContract.connect(signer[1]).requestToVote();
await voteContract.connect(signer[2]).requestToVote();
await voteContract.connect(signer[3]).requestToVote();

//Approve voters with the admin account
console.log("-".repeat(50));
console.log("Approving voters with admin account...");
await voteContract.approveVoter(signer[1].address);
await voteContract.approveVoter(signer[2].address);
await voteContract.approveVoter(signer[3].address);

//Open votation with the admin account
console.log("-".repeat(50));
console.log("Starting votation with admin account...");
await voteContract.startVotation();
const votationStateEvent = await voteContract.queryFilter(
	voteContract.filters.VotationStatusChanged()
);
for (const event of votationStateEvent) {
	console.log("New votation status:", votationStatus[Number(event.args?.[0])]);
}

//Cast votes
console.log("-".repeat(50));
console.log("Casting votes with different signers...");
await voteContract.connect(signer[1]).vote(0); // Alice
await voteContract.connect(signer[2]).vote(1); // Bob
await voteContract.connect(signer[3]).vote(0); // Alice

//End votation with the admin account
console.log("-".repeat(50));
console.log("Ending votation with admin account...");
await voteContract.endVotation();
const votationEndEvent = await voteContract.queryFilter(
	voteContract.filters.VotationStatusChanged()
);
for (const event of votationEndEvent) {
	console.log("New votation status:", votationStatus[Number(event.args?.[0])]);
}

//Get final votes
console.log("-".repeat(50));
console.log("Final votes:");
const finalVotes = await voteContract.getFinalVotes();

for (let i = 0; i < finalVotes.length; i++) {
	console.log(
		`Candidate: ${finalVotes[i].name}, Votes: ${finalVotes[i].votes.toString()}`
	);
}

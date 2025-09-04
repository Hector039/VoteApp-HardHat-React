import { network } from "hardhat";

const { ethers } = await network.connect({
	network: "ganache",
	chainType: "http",
});

const [sender] = await ethers.getSigners();
console.log("Sender Address:", sender.address);

const VoteContract = await ethers.getContractFactory("Vote");
const voteContract = await VoteContract.deploy(sender.address);
console.log("Vote contract deployed to:", await voteContract.getAddress());

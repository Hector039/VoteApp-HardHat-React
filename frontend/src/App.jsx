import { useState, useEffect } from "react";
import { ethers } from "ethers";
import voteAbi from "./assets/Vote.json";
import "./App.css";

const CONTRACT_ADDRESS = "0x...."; // replace qith your vote contract address

function App() {
	const [provider, setProvider] = useState(null);
	const [signer, setSigner] = useState(null);
	const [contract, setContract] = useState(null);
	const [account, setAccount] = useState(null);
	const [status, setStatus] = useState("");

	// Admin
	const [candidateName, setCandidateName] = useState("");
	const [approveAddress, setApproveAddress] = useState("");
	const [candidates, setCandidates] = useState([]);
	const [results, setResults] = useState([]);

	// Voter
	const [selectedCandidate, setSelectedCandidate] = useState(null);

	// Votation Status
	const votState = ["CLOSED", "OPEN", "ENDED"];

	useEffect(() => {
		if (window.ethereum) {
			const prov = new ethers.BrowserProvider(window.ethereum);
			setProvider(prov);
		}
	}, []);

	const connectWallet = async () => {
		const accs = await provider.send("eth_requestAccounts", []);
		setAccount(accs[0]);
		const signer = await provider.getSigner();
		setSigner(signer);
		const contract = new ethers.Contract(CONTRACT_ADDRESS, voteAbi.abi, signer);
		setContract(contract);

		const voteStatus = await contract.getVotationStatus();
		setStatus(votState[Number(voteStatus)]);
	};

	const addCandidate = async () => {
		try {
			const tx = await contract.addCandidate(candidateName);
			await tx.wait();
			setCandidateName("");
		} catch (error) {
			console.error(error);
		}
	};

	const approveVoter = async () => {
		try {
			const tx = await contract.approveVoter(approveAddress);
			await tx.wait();
			setApproveAddress("");
		} catch (error) {
			console.error(error);
		}
	};

	const startVotation = async () => {
		try {
			const tx = await contract.startVotation();
			await tx.wait();
			const voteStatus = await contract.getVotationStatus();
			setStatus(votState[Number(voteStatus)]);
		} catch (error) {
			console.error(error);
		}
	};

	const endVotation = async () => {
		try {
			const tx = await contract.endVotation();
			await tx.wait();
			const res = await contract.getFinalVotes();
			setResults(res);
			const voteStatus = await contract.getVotationStatus();
			setStatus(votState[Number(voteStatus)]);
		} catch (error) {
			console.error(error);
		}
	};

	const resetVotation = async () => {
		try {
			const tx = await contract.reset();
			await tx.wait();
			const voteStatus = await contract.getVotationStatus();
			setStatus(votState[Number(voteStatus)]);
		} catch (error) {
			console.error(error);
		}
	};

	const requestToVote = async () => {
		try {
			const tx = await contract.requestToVote();
			await tx.wait();
		} catch (error) {
			console.error(error);
		}
	};

	const vote = async () => {
		try {
			const tx = await contract.vote(selectedCandidate);
			await tx.wait();
			setSelectedCandidate(null);
		} catch (error) {
			console.error(error);
		}
	};

	const fetchCandidates = async () => {
		try {
			const count = await contract.candidatesCount();
			let list = [];
			for (let i = 0; i < count; i++) {
				const cand = await contract.candidates(i);
				list.push({ id: i, name: cand.name, votes: cand.votes });
			}
			setCandidates(list);
		} catch (error) {
			console.error(error);
		}
	};

	return (
		<div className="min-h-screen bg-gray-100 text-gray-800 flex flex-col items-center p-6">
			<h1 className="text-2xl font-bold mb-6">🗳️ DApp Votación</h1>
			<p className="font-medium">
				Estado de la Votación:
				<span className="ml-2 px-2 py-1 rounded">{status}</span>
			</p>
			{!account ? (
				<button
					onClick={connectWallet}
					className="bg-blue-500 text-white px-4 py-2 rounded-lg shadow"
				>
					Conectar Wallet
				</button>
			) : (
				<div className="grid grid-cols-1 md:grid-cols-2 gap-8 w-full max-w-5xl">
					{/* ADMIN */}
					<div className="bg-white rounded-2xl p-6 shadow-md">
						<h2 className="text-xl font-semibold mb-4">👨‍💼 Admin</h2>
						<input
							value={candidateName}
							onChange={(e) => setCandidateName(e.target.value)}
							placeholder="Nombre candidato"
							className="border p-2 rounded w-full mb-2"
						/>
						<button
							onClick={addCandidate}
							className="bg-green-500 text-white px-3 py-1 rounded mb-4"
						>
							Agregar Candidato
						</button>

						<input
							value={approveAddress}
							onChange={(e) => setApproveAddress(e.target.value)}
							placeholder="Dirección votante"
							className="border p-2 rounded w-full mb-2"
						/>
						<button
							onClick={approveVoter}
							className="bg-purple-500 text-white px-3 py-1 rounded mb-4"
						>
							Aprobar Votante
						</button>

						<div className="flex gap-2 mb-4">
							<button
								onClick={startVotation}
								className="bg-blue-500 text-white px-3 py-1 rounded"
							>
								Iniciar
							</button>
							<button
								onClick={endVotation}
								className="bg-red-500 text-white px-3 py-1 rounded"
							>
								Finalizar
							</button>
							<button
								onClick={resetVotation}
								className="bg-red-500 text-white px-3 py-1 rounded"
							>
								Reset
							</button>
						</div>

						<button
							onClick={fetchCandidates}
							className="bg-gray-500 text-white px-3 py-1 rounded"
						>
							Ver Candidatos
						</button>

						{results.length > 0 && (
							<div className="mt-4">
								<h3 className="font-bold">📊 Resultados:</h3>
								<ul>
									{results.map((c, i) => (
										<li key={i}>
											{c.name} - {c.votes.toString()} votos
										</li>
									))}
								</ul>
							</div>
						)}
					</div>

					{/* VOTANTE */}
					<div className="bg-white rounded-2xl p-6 shadow-md">
						<h2 className="text-xl font-semibold mb-4">🙋 Votante</h2>
						<button
							onClick={requestToVote}
							className="bg-yellow-500 text-white px-3 py-1 rounded mb-4"
						>
							Solicitar Registro
						</button>

						<h3 className="font-bold">Candidatos</h3>
						<ul className="mb-4">
							{candidates.map((c) => (
								<li
									key={c.id}
									className="flex justify-between items-center border-b py-1"
								>
									<span>{c.name}</span>
									<button
										onClick={() => setSelectedCandidate(c.id)}
										className={`px-3 py-1 rounded ${
											selectedCandidate === c.id ? "bg-blue-700 text-white" : "bg-blue-300"
										}`}
									>
										Votar
									</button>
								</li>
							))}
						</ul>

						{selectedCandidate !== null && (
							<button
								onClick={vote}
								className="bg-green-600 text-white px-4 py-2 rounded"
							>
								Confirmar Voto
							</button>
						)}
					</div>
				</div>
			)}
		</div>
	);
}

export default App;
